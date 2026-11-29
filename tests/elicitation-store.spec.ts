import { describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_ELICITATION_TIMEOUT_MS,
  ElicitationBroker,
  MAX_ELICITATION_MESSAGE_LENGTH,
  callWithUrlElicitations,
  isSafePropertyName,
  urlElicitationsFromError,
  validateElicitationContent,
  validateElicitationUrl,
  type ElicitationFormSchema,
} from '../src/elicitation-store'
import { UrlElicitationRequiredError, ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js'
import type { ElicitationSetting } from '../src/config'

const formSchema: ElicitationFormSchema = {
  type: 'object',
  required: ['email'],
  properties: {
    email: { type: 'string', title: 'Email', format: 'email' },
    seats: { type: 'integer', title: 'Seats', minimum: 1, maximum: 10 },
    newsletter: { type: 'boolean', title: 'Newsletter' },
    plan: { type: 'string', title: 'Plan', enum: ['free', 'pro'], enumNames: ['Free', 'Pro'] },
    regions: {
      type: 'array',
      title: 'Regions',
      items: { type: 'string', enum: ['eu', 'us'] },
      minItems: 1,
    },
  },
}

function makeBroker(policy: ElicitationSetting = 'all', overrides: { timeoutMs?: number } = {}) {
  return new ElicitationBroker({ policyFor: () => policy, ...overrides })
}

function formRequest(schema: ElicitationFormSchema = formSchema) {
  return { message: 'Please fill this in', mode: 'form' as const, requestedSchema: schema }
}

function urlRequest(url = 'https://auth.example.com/oauth?state=abc', elicitationId = 'elic-1') {
  return { message: 'Sign in to continue', mode: 'url' as const, url, elicitationId }
}

describe('validateElicitationUrl', () => {
  it('accepts https URLs and reports origin/host', () => {
    const result = validateElicitationUrl('https://auth.example.com/oauth?x=1')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.origin).toBe('https://auth.example.com')
    expect(result.host).toBe('auth.example.com')
  })

  it('allows http only on loopback hosts', () => {
    expect(validateElicitationUrl('http://localhost:3000/cb').ok).toBe(true)
    expect(validateElicitationUrl('http://127.0.0.1/cb').ok).toBe(true)
    expect(validateElicitationUrl('http://example.com/cb').ok).toBe(false)
  })

  it('rejects javascript:, data:, file:, relative and credential-bearing URLs', () => {
    for (const url of [
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'file:///etc/passwd',
      '/relative/path',
      'https://user:pass@example.com/cb',
    ]) {
      expect(validateElicitationUrl(url).ok, url).toBe(false)
    }
  })

  it('rejects missing and oversized URLs', () => {
    expect(validateElicitationUrl(undefined).ok).toBe(false)
    expect(validateElicitationUrl('').ok).toBe(false)
    expect(validateElicitationUrl(`https://example.com/${'a'.repeat(5000)}`).ok).toBe(false)
  })
})

describe('validateElicitationContent', () => {
  it('accepts a complete, well-typed response and drops absent optional fields', () => {
    const result = validateElicitationContent(formSchema, {
      email: 'a@b.co',
      seats: 3,
      regions: ['eu'],
    })
    expect(result).toEqual({
      ok: true,
      content: { email: 'a@b.co', seats: 3, regions: ['eu'] },
    })
  })

  it('rejects a missing required field', () => {
    const result = validateElicitationContent(formSchema, { seats: 2 })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.reason).toContain('"email" is required')
  })

  it('rejects wrong types, out-of-enum values, and numeric bounds', () => {
    expect(validateElicitationContent(formSchema, { email: 5 }).ok).toBe(false)
    expect(validateElicitationContent(formSchema, { email: 'a@b.co', plan: 'enterprise' }).ok).toBe(false)
    expect(validateElicitationContent(formSchema, { email: 'a@b.co', seats: 0 }).ok).toBe(false)
    expect(validateElicitationContent(formSchema, { email: 'a@b.co', seats: 2.5 }).ok).toBe(false)
    expect(validateElicitationContent(formSchema, { email: 'a@b.co', regions: ['mars'] }).ok).toBe(false)
    expect(validateElicitationContent(formSchema, { email: 'a@b.co', regions: [] }).ok).toBe(false)
  })

  it('rejects an invalid email and unknown fields', () => {
    expect(validateElicitationContent(formSchema, { email: 'not-an-email' }).ok).toBe(false)
    expect(validateElicitationContent(formSchema, { email: 'a@b.co', injected: 'x' }).ok).toBe(false)
  })

  it('validates date, date-time and uri formats', () => {
    const schema: ElicitationFormSchema = {
      type: 'object',
      properties: {
        when: { type: 'string', format: 'date' },
        at: { type: 'string', format: 'date-time' },
        link: { type: 'string', format: 'uri' },
      },
    }
    expect(validateElicitationContent(schema, { when: '2026-02-30' }).ok).toBe(false)
    expect(validateElicitationContent(schema, { when: '2026-02-28' }).ok).toBe(true)
    expect(validateElicitationContent(schema, { at: 'yesterday' }).ok).toBe(false)
    expect(validateElicitationContent(schema, { at: '2026-02-28T10:00:00Z' }).ok).toBe(true)
    expect(validateElicitationContent(schema, { link: 'nope' }).ok).toBe(false)
    expect(validateElicitationContent(schema, { link: 'https://example.com/x' }).ok).toBe(true)
  })

  it('rejects a non-object response', () => {
    expect(validateElicitationContent(formSchema, 'x').ok).toBe(false)
    expect(validateElicitationContent(undefined, {}).ok).toBe(false)
  })
})

describe('ElicitationBroker form mode', () => {
  it('lists a pending request and resolves it on accept with validated content', async () => {
    const broker = makeBroker()
    const pending = broker.requestForm('srv', formRequest())

    const [snapshot] = broker.list()
    expect(snapshot.mode).toBe('form')
    expect(snapshot.serverName).toBe('srv')
    expect(snapshot.message).toBe('Please fill this in')
    expect(snapshot.requestedSchema?.properties.email.title).toBe('Email')
    expect(snapshot.expiresAt - snapshot.createdAt).toBe(DEFAULT_ELICITATION_TIMEOUT_MS)

    broker.respond(snapshot.requestId, 'accept', { email: 'a@b.co', seats: 2 })
    await expect(pending).resolves.toEqual({ action: 'accept', content: { email: 'a@b.co', seats: 2 } })
    expect(broker.list()).toEqual([])
  })

  it('keeps the request pending when the response fails schema validation', async () => {
    const broker = makeBroker()
    void broker.requestForm('srv', formRequest())
    const [snapshot] = broker.list()

    expect(() => broker.respond(snapshot.requestId, 'accept', { email: 'nope' })).toThrow(/email/i)
    expect(broker.list()).toHaveLength(1)
  })

  it('resolves decline and cancel without content', async () => {
    const broker = makeBroker()
    const declined = broker.requestForm('srv', formRequest())
    broker.respond(broker.list()[0].requestId, 'decline')
    await expect(declined).resolves.toEqual({ action: 'decline' })

    const cancelled = broker.requestForm('srv', formRequest())
    broker.respond(broker.list()[0].requestId, 'cancel')
    await expect(cancelled).resolves.toEqual({ action: 'cancel' })
  })

  it('rejects responses for unknown request ids', () => {
    const broker = makeBroker()
    expect(() => broker.respond('missing', 'accept', {})).toThrow(/Unknown or expired/)
  })

  it('cancels immediately when the server policy denies forms', async () => {
    const broker = makeBroker('url')
    await expect(broker.requestForm('srv', formRequest())).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('cancels immediately when the server policy denies elicitation entirely', async () => {
    const broker = makeBroker('deny')
    await expect(broker.requestForm('srv', formRequest())).resolves.toEqual({ action: 'cancel' })
    await expect(broker.requestUrl('srv', urlRequest())).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('bounds message and schema text from the server', async () => {
    const broker = makeBroker()
    void broker.requestForm('srv', {
      message: `${'\u001b[31m'}${'x'.repeat(MAX_ELICITATION_MESSAGE_LENGTH + 100)}`,
      mode: 'form',
      requestedSchema: {
        type: 'object',
        properties: { field: { type: 'string', title: 't'.repeat(500), description: 'd'.repeat(5000) } },
      },
    })
    const [snapshot] = broker.list()
    expect(snapshot.message.startsWith('\u001b')).toBe(false)
    expect(snapshot.message.length).toBeLessThanOrEqual(MAX_ELICITATION_MESSAGE_LENGTH + 1)
    expect(snapshot.requestedSchema?.properties.field.title!.length).toBeLessThanOrEqual(201)
    expect(snapshot.requestedSchema?.properties.field.description!.length).toBeLessThanOrEqual(1001)
  })

  it('caps the number of outstanding requests', async () => {
    const broker = new ElicitationBroker({ policyFor: () => 'form', maxPending: 1 })
    const first = broker.requestForm('srv', formRequest())
    await expect(broker.requestForm('srv', formRequest())).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toHaveLength(1)
    broker.cancelServer('srv')
    await expect(first).resolves.toEqual({ action: 'cancel' })
  })
})

describe('ElicitationBroker url mode', () => {
  it('accepts a valid https URL and resolves on user consent', async () => {
    const broker = makeBroker()
    const pending = broker.requestUrl('srv', urlRequest())

    const [snapshot] = broker.list()
    expect(snapshot.mode).toBe('url')
    expect(snapshot.url).toBe('https://auth.example.com/oauth?state=abc')
    expect(snapshot.host).toBe('auth.example.com')
    expect(snapshot.elicitationId).toBe('elic-1')

    broker.respond(snapshot.requestId, 'accept')
    await expect(pending).resolves.toEqual({ action: 'accept' })
  })

  it('cancels an invalid URL without queueing it', async () => {
    const broker = makeBroker()
    await expect(broker.requestUrl('srv', urlRequest('javascript:alert(1)'))).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('auto-accepts matching URL elicitations on notifications/elicitation/complete', async () => {
    const broker = makeBroker()
    const pending = broker.requestUrl('srv', urlRequest('https://example.com/cb', 'elic-42'))
    broker.complete('srv', 'elic-42')
    await expect(pending).resolves.toEqual({ action: 'accept' })
  })

  it('matches whitespace-padded elicitationId on notifications/elicitation/complete', async () => {
    const broker = makeBroker()
    const pending = broker.requestUrl('srv', urlRequest('https://example.com/cb', 'elic-42'))
    broker.complete('srv', '  elic-42  ')
    await expect(pending).resolves.toEqual({ action: 'accept' })
  })

  it('ignores completion notifications for another elicitationId or server', async () => {
    const broker = makeBroker()
    void broker.requestUrl('srv', urlRequest('https://example.com/cb', 'elic-42'))
    broker.complete('srv', 'other')
    broker.complete('other-server', 'elic-42')
    expect(broker.list()).toHaveLength(1)
    broker.cancelServer('srv')
  })
})

describe('ElicitationBroker lifecycle', () => {
  it('times out to cancel so the server is never left waiting', async () => {
    vi.useFakeTimers()
    try {
      const broker = new ElicitationBroker({ policyFor: () => 'all', timeoutMs: 1000 })
      const pending = broker.requestForm('srv', formRequest())
      await vi.advanceTimersByTimeAsync(1000)
      await expect(pending).resolves.toEqual({ action: 'cancel' })
      expect(broker.list()).toEqual([])
    } finally {
      vi.useRealTimers()
    }
  })

  it('cancels a pending request when its abort signal fires', async () => {
    const broker = makeBroker()
    const controller = new AbortController()
    const pending = broker.requestForm('srv', formRequest(), controller.signal)
    expect(broker.list()).toHaveLength(1)

    controller.abort()

    await expect(pending).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('returns cancel immediately for an already-aborted signal', async () => {
    const broker = makeBroker()
    const controller = new AbortController()
    controller.abort()
    await expect(broker.requestUrl('srv', urlRequest(), controller.signal)).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('cancelServer settles only that server and notifies on every change', async () => {
    const onChanged = vi.fn()
    const broker = new ElicitationBroker({ policyFor: () => 'all', onChanged })
    const mine = broker.requestForm('srv', formRequest())
    const other = broker.requestForm('other', formRequest())

    broker.cancelServer('srv')
    await expect(mine).resolves.toEqual({ action: 'cancel' })
    expect(broker.list().map(item => item.serverName)).toEqual(['other'])
    expect(onChanged).toHaveBeenCalled()

    broker.dispose()
    await expect(other).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('exposes the configured policy per server', () => {
    const broker = new ElicitationBroker({ policyFor: (name) => (name === 'strict' ? 'deny' : undefined) })
    expect(broker.policy('strict')).toBe('deny')
    expect(broker.policy('anything-else')).toBe('form')
  })
})

describe('UrlElicitationRequired handling', () => {
  const urlElicitations = [urlRequest('https://example.com/auth', 'elic-7')]

  it('recognizes the SDK error and raw -32042 errors', () => {
    expect(urlElicitationsFromError(new UrlElicitationRequiredError(urlElicitations))).toHaveLength(1)
    expect(urlElicitationsFromError(new McpError(ErrorCode.UrlElicitationRequired, 'need auth', {
      elicitations: urlElicitations,
    }))).toHaveLength(1)
    expect(urlElicitationsFromError(new Error('boom'))).toEqual([])
  })

  it('retries the tool call once after the human accepts the URL', async () => {
    const broker = makeBroker()
    let attempts = 0
    const call = vi.fn(async () => {
      attempts++
      if (attempts === 1) throw new UrlElicitationRequiredError(urlElicitations)
      return { content: [{ type: 'text', text: 'ok' }] }
    })

    const resultPromise = callWithUrlElicitations(broker, 'srv', call)
    await vi.waitFor(() => expect(broker.list()).toHaveLength(1))
    broker.respond(broker.list()[0].requestId, 'accept')

    await expect(resultPromise).resolves.toEqual({ content: [{ type: 'text', text: 'ok' }] })
    expect(call).toHaveBeenCalledTimes(2)
  })

  it('rethrows the original error when the human declines', async () => {
    const broker = makeBroker()
    const error = new UrlElicitationRequiredError(urlElicitations)
    const call = vi.fn(async () => { throw error })

    const resultPromise = callWithUrlElicitations(broker, 'srv', call)
    await vi.waitFor(() => expect(broker.list()).toHaveLength(1))
    broker.respond(broker.list()[0].requestId, 'decline')

    await expect(resultPromise).rejects.toBe(error)
    expect(call).toHaveBeenCalledTimes(1)
  })

  it('does not surface URLs for a server whose policy forbids url mode', async () => {
    const broker = makeBroker('form')
    const error = new UrlElicitationRequiredError(urlElicitations)
    await expect(callWithUrlElicitations(broker, 'srv', async () => { throw error })).rejects.toBe(error)
    expect(broker.list()).toEqual([])
  })

  it('passes non-32042 failures straight through without retrying', async () => {
    const broker = makeBroker()
    const call = vi.fn(async () => { throw new Error('boom') })
    await expect(callWithUrlElicitations(broker, 'srv', call)).rejects.toThrow('boom')
    expect(call).toHaveBeenCalledTimes(1)
  })
})

describe('elicitation schema hardening (audit fix 3)', () => {
  it('drops prototype-key property names and refuses them in responses', async () => {
    const broker = makeBroker()
    const schema = {
      type: 'object' as const,
      properties: {
        ['__proto__']: { type: 'string' as const },
        constructor: { type: 'string' as const },
        prototype: { type: 'string' as const },
        safe: { type: 'string' as const },
      },
      required: ['__proto__', 'safe'],
    }
    void broker.requestForm('srv', { message: 'm', mode: 'form', requestedSchema: schema as any })

    const [snapshot] = broker.list()
    expect(Object.keys(snapshot.requestedSchema!.properties)).toEqual(['safe'])
    // The unsafe name is not required anymore either (it can never be rendered).
    expect(snapshot.requestedSchema!.required).toEqual(['safe'])
    // Nothing leaked onto Object.prototype.
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)

    // A response echoing the forbidden key is refused (JSON.parse does create
    // a real own `__proto__` property), so nothing reaches the server.
    expect(() => broker.respond(
      snapshot.requestId,
      'accept',
      JSON.parse('{"safe":"a","__proto__":"polluted"}'),
    )).toThrow(/Unexpected field/)
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)
    broker.respond(snapshot.requestId, 'accept', { safe: 'a' })
    await expect(broker.list()).toEqual([])
  })

  it('rejects a response carrying a forbidden key outright', () => {
    const broker = makeBroker()
    void broker.requestForm('srv', formRequest())
    const [snapshot] = broker.list()

    // JSON.parse creates a real own `__proto__` property.
    const content = JSON.parse('{"email":"a@b.co","__proto__":{"polluted":true}}')
    expect(() => broker.respond(snapshot.requestId, 'accept', content)).toThrow(/Unexpected field/)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('uses own-property reads, so inherited members are not mistaken for answers', () => {
    const broker = makeBroker()
    void broker.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: {
        type: 'object',
        required: ['toString'],
        properties: { toString: { type: 'string' as const } },
      },
    })
    const [snapshot] = broker.list()

    // An object literal inherits `toString`, but that must not satisfy `required`.
    expect(() => broker.respond(snapshot.requestId, 'accept', {})).toThrow(/"toString" is required/)
    broker.respond(snapshot.requestId, 'accept', { toString: 'value' })
  })

  it('whitelists property fields instead of spreading them', async () => {
    const broker = makeBroker()
    void broker.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: {
        type: 'object',
        properties: {
          evil: {
            type: 'string' as const,
            title: '\u202Egnp.exe',
            description: 'x'.repeat(5000),
            javascript: 'alert(1)',
            onClick: 'steal()',
            default: 42,
            format: 'javascript',
          } as any,
        },
      },
    })
    const [snapshot] = broker.list()
    const property = snapshot.requestedSchema!.properties.evil

    expect(property.title).toBe('gnp.exe')
    expect(property.description!.length).toBeLessThanOrEqual(1001)
    expect(property.format).toBeUndefined()
    expect(property.default).toBeUndefined()
    expect(Object.keys(property).sort()).toEqual(['description', 'title', 'type'])
  })

  it('skips malformed oneOf/anyOf entries instead of crashing', async () => {
    const broker = makeBroker()
    void broker.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: {
        type: 'object',
        properties: {
          choice: {
            oneOf: [null, 42, 'str', { const: 7 }, { const: 'ok', title: { nested: true } }],
          } as any,
        },
      },
    })
    const [snapshot] = broker.list()
    expect(snapshot.requestedSchema!.properties.choice.oneOf).toEqual([{ const: 'ok', title: 'ok' }])
    broker.cancelServer('srv')
  })

  it('treats an options-only property as an implicit string enum', () => {
    const broker = makeBroker()
    void broker.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: {
        type: 'object',
        required: ['plan'],
        properties: { plan: { enum: ['free', 'pro'] } as any },
      },
    })
    const [snapshot] = broker.list()

    expect(snapshot.requestedSchema!.properties.plan.type).toBe('string')
    expect(() => broker.respond(snapshot.requestId, 'accept', { plan: 'enterprise' })).toThrow(/must be one of/)
    broker.respond(snapshot.requestId, 'accept', { plan: 'pro' })
  })

  it('caps property count and enum option lists', async () => {
    const tooMany = makeBroker()
    await expect(tooMany.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: {
        type: 'object',
        properties: Object.fromEntries(
          Array.from({ length: 65 }, (_, index) => [`p${index}`, { type: 'string' }]),
        ),
      },
    })).resolves.toEqual({ action: 'cancel' })
    expect(tooMany.list()).toEqual([])

    const manyOptions = makeBroker()
    void manyOptions.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: {
        type: 'object',
        properties: { pick: { type: 'string', enum: Array.from({ length: 300 }, (_, i) => `v${i}`) } },
      },
    })
    const [snapshot] = manyOptions.list()
    expect(snapshot.requestedSchema!.properties.pick.enum).toHaveLength(256)
    manyOptions.cancelServer('srv')
  })
})

describe('elicitation text sanitization (audit fix 7)', () => {
  it('strips bidi overrides, isolates, C1 controls, and Unicode tag chars from prompts and labels', async () => {
    const broker = makeBroker()
    const tagged = 'hello\u{E0001}\u{E0068}\u{E007F}world'
    void broker.requestForm('srv', {
      message: `${tagged}\u202E!\u2066\u0085\u061C\u200E`,
      mode: 'form',
      requestedSchema: {
        type: 'object',
        properties: { f: { type: 'string', title: 'a\u202E\u{E0020}b', description: 'c\u009F d\u{E007E}' } },
      },
    })
    const [snapshot] = broker.list()
    expect(snapshot.message).toBe('helloworld!')
    expect(snapshot.requestedSchema!.properties.f.title).toBe('ab')
    expect(snapshot.requestedSchema!.properties.f.description).toBe('c d')
    broker.cancelServer('srv')
  })

  it('rejects property names containing Unicode tag characters', () => {
    expect(isSafePropertyName('safe_field')).toBe(true)
    expect(isSafePropertyName('evil\u{E0020}field')).toBe(false)
    expect(isSafePropertyName('\u{E0000}')).toBe(false)
  })
})

describe('-32042 batches (audit fix 4)', () => {
  const twoUrls = [
    urlRequest('https://a.example.com/x', 'id-a'),
    urlRequest('https://b.example.com/y', 'id-b'),
  ]

  it('cancels the siblings as soon as one prompt is declined', async () => {
    const broker = makeBroker()
    const result = broker.awaitUrlElicitations('srv', twoUrls)
    await vi.waitFor(() => expect(broker.list()).toHaveLength(2))

    broker.respond(broker.list()[0].requestId, 'decline')

    await expect(result).resolves.toBe(false)
    expect(broker.list()).toEqual([])
  })

  it('refuses the whole batch up front when it would exceed the pending cap', async () => {
    const broker = new ElicitationBroker({ policyFor: () => 'all', maxPending: 1 })
    const first = broker.requestForm('srv', formRequest())

    await expect(broker.awaitUrlElicitations('srv', twoUrls)).resolves.toBe(false)
    expect(broker.list()).toHaveLength(1)
    broker.cancelServer('srv')
    await first
  })

  it('refuses a batch entry with a missing elicitationId', async () => {
    const broker = makeBroker()
    await expect(broker.awaitUrlElicitations('srv', [urlRequest('https://a.example.com/x', '')])).resolves.toBe(false)
    expect(broker.list()).toEqual([])
  })

  it('aborts a pending batch when the caller signal fires', async () => {
    const broker = makeBroker()
    const controller = new AbortController()
    const result = broker.awaitUrlElicitations('srv', twoUrls, controller.signal)
    await vi.waitFor(() => expect(broker.list()).toHaveLength(2))

    controller.abort()
    await expect(result).resolves.toBe(false)
    expect(broker.list()).toEqual([])
  })

  it('does not retry the tool call when the abort fired before the retry', async () => {
    const broker = makeBroker()
    const controller = new AbortController()
    const error = new UrlElicitationRequiredError(twoUrls)
    const call = vi.fn(async () => { throw error })

    const result = callWithUrlElicitations(broker, 'srv', call, controller.signal)
    await vi.waitFor(() => expect(broker.list()).toHaveLength(2))
    controller.abort()

    await expect(result).rejects.toBe(error)
    expect(call).toHaveBeenCalledTimes(1)
  })
})

describe('elicitation validation parity (audit fix 11)', () => {
  it('requires a full RFC 3339 date-time', () => {
    const schema: ElicitationFormSchema = {
      type: 'object',
      properties: { at: { type: 'string', format: 'date-time' } },
    }
    for (const value of ['1', '2026', '2026-01-01', '2026-01-01T10:00']) {
      expect(validateElicitationContent(schema, { at: value }).ok, value).toBe(false)
    }
    expect(validateElicitationContent(schema, { at: '2026-01-01T10:00:00Z' }).ok).toBe(true)
    expect(validateElicitationContent(schema, { at: '2026-01-01T10:00:00.250+02:00' }).ok).toBe(true)
  })

  it('cancels a form whose schema cannot be rendered', async () => {
    const broker = makeBroker()
    await expect(broker.requestForm('srv', {
      message: 'm',
      mode: 'form',
      requestedSchema: { type: 'object', properties: {} },
    })).resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('cancels a URL elicitation with a missing or empty elicitationId', async () => {
    const broker = makeBroker()
    await expect(broker.requestUrl('srv', { message: 'm', mode: 'url', elicitationId: '', url: 'https://a.example.com' }))
      .resolves.toEqual({ action: 'cancel' })
    await expect(broker.requestUrl('srv', { message: 'm', mode: 'url', elicitationId: '   ', url: 'https://a.example.com' }))
      .resolves.toEqual({ action: 'cancel' })
    expect(broker.list()).toEqual([])
  })

  it('ignores an empty elicitationId in notifications/elicitation/complete', async () => {
    const broker = makeBroker()
    void broker.requestUrl('srv', urlRequest('https://a.example.com/x', 'id-a'))
    broker.complete('srv', '')
    expect(broker.list()).toHaveLength(1)
    broker.cancelServer('srv')
  })
})
