// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ElicitationOverlay, buildFormContent, initialFormValues, type ElicitationFormSchema, type PendingElicitation } from '../src/client/ElicitationOverlay'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

function makeFormElicitation(overrides: Partial<PendingElicitation> = {}): PendingElicitation {
  return {
    requestId: 'req-1',
    serverName: 'analytics',
    mode: 'form',
    message: 'Configure the export',
    createdAt: 1,
    expiresAt: 2,
    requestedSchema: {
      type: 'object',
      required: ['email', 'plan'],
      properties: {
        email: { type: 'string', title: 'Email', format: 'email' },
        plan: { type: 'string', title: 'Plan', enum: ['free', 'pro'], enumNames: ['Free', 'Pro'] },
        seats: { type: 'integer', title: 'Seats', minimum: 1, maximum: 10, default: 2 },
        newsletter: { type: 'boolean', title: 'Newsletter', default: true },
        regions: {
          type: 'array',
          title: 'Regions',
          items: { type: 'string', enum: ['eu', 'us'] },
        },
      },
    },
    ...overrides,
  }
}

function makeUrlElicitation(overrides: Partial<PendingElicitation> = {}): PendingElicitation {
  return {
    requestId: 'req-url',
    serverName: 'github',
    mode: 'url',
    message: 'Authorize GitHub access',
    createdAt: 1,
    expiresAt: 2,
    url: 'https://github.com/login/oauth/authorize?client_id=abc',
    origin: 'https://github.com',
    host: 'github.com',
    elicitationId: 'elic-1',
    ...overrides,
  }
}

describe('ElicitationOverlay', () => {
  let container: HTMLDivElement | undefined
  let root: Root | undefined

  afterEach(() => {
    if (root) act(() => root!.unmount())
    container?.remove()
    container = undefined
    root = undefined
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  async function renderOverlay(pending: PendingElicitation[], respondResult: unknown = { ok: true, value: { resolved: true } }, listResult?: unknown) {
    const call = vi.fn(async (_base: string, method: string) => {
      if (method === 'mcp-apps/elicitation/list') {
        return { ok: true as const, value: listResult ?? pending }
      }
      if (method === 'mcp-apps/elicitation/respond') {
        return respondResult
      }
      return { ok: true as const, value: null }
    })

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(ElicitationOverlay, {
        connection: { rpc: { call } } as any,
        pollIntervalMs: 60_000,
      }))
      await Promise.resolve()
      await Promise.resolve()
    })
    return call
  }

  function respondCalls(call: ReturnType<typeof vi.fn>) {
    return call.mock.calls.filter(([, method]) => method === 'mcp-apps/elicitation/respond')
  }

  function buttonByText(text: string) {
    const buttons = Array.from(container!.querySelectorAll('button'))
    const match = buttons.find(button => button.textContent === text)
    if (!match) throw new Error(`No button with text "${text}"; have: ${buttons.map(b => b.textContent).join(', ')}`)
    return match as HTMLButtonElement
  }

  it('renders nothing when no elicitation is pending', async () => {
    await renderOverlay([])
    expect(container!.querySelector('[data-mcp-apps-elicitation]')).toBeNull()
  })

  it('renders a form with server badge, labels, and schema defaults', async () => {
    await renderOverlay([makeFormElicitation()])

    expect(container!.querySelector('[data-elicitation-server="analytics"]')).not.toBeNull()
    expect(container!.textContent).toContain('Configure the export')
    expect(container!.textContent).toContain('Email')
    expect(container!.textContent).toContain('Plan')
    expect(container!.querySelector('input[type="email"]')).not.toBeNull()

    const number = container!.querySelector('input[type="number"]') as HTMLInputElement
    expect(number.value).toBe('2')
    const news = container!.querySelector('input[type="checkbox"]') as HTMLInputElement
    expect(news.checked).toBe(true)
    const select = container!.querySelector('select') as HTMLSelectElement
    expect(select.value).toBe('')
    expect(Array.from(select.options).map(option => option.textContent)).toContain('Pro')
  })

  it('submits the typed values as an accept response', async () => {
    const call = await renderOverlay([makeFormElicitation()])

    const email = container!.querySelector('input[type="email"]') as HTMLInputElement
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(email, 'ops@example.com')
      email.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const select = container!.querySelector('select') as HTMLSelectElement
    await act(async () => {
      select.value = 'pro'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })

    await act(async () => {
      buttonByText('Submit').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const [respondCall] = respondCalls(call)
    expect(respondCall[2]).toEqual({
      requestId: 'req-1',
      action: 'accept',
      content: { email: 'ops@example.com', plan: 'pro', seats: 2, newsletter: true },
    })
  })

  it('blocks submit on a missing required field without calling the host', async () => {
    const call = await renderOverlay([makeFormElicitation()])

    await act(async () => {
      buttonByText('Submit').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(respondCalls(call)).toHaveLength(0)
    expect(container!.querySelector('[data-elicitation-error]')!.textContent).toContain('"Email" is required')
  })

  it('surfaces a host validation error and keeps the form visible', async () => {
    await renderOverlay(
      [makeFormElicitation()],
      { ok: false, error: { code: 'bad-request', message: 'Field "plan" must be one of: free, pro', details: {} } },
    )

    const email = container!.querySelector('input[type="email"]') as HTMLInputElement
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(email, 'ops@example.com')
      email.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const select = container!.querySelector('select') as HTMLSelectElement
    await act(async () => {
      select.value = 'pro'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await act(async () => {
      buttonByText('Submit').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(container!.querySelector('[data-elicitation-error]')!.textContent).toContain('must be one of')
    expect(container!.querySelector('[data-elicitation-form]')).not.toBeNull()
  })

  it('renders URL consent with the target host and opens it on accept', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    const call = await renderOverlay([makeUrlElicitation()])

    expect(container!.querySelector('[data-elicitation-url-host="github.com"]')).not.toBeNull()
    expect(container!.textContent).toContain('Authorize GitHub access')
    expect(container!.textContent).toContain('recognise this site')

    await act(async () => {
      buttonByText('Open link & continue').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(open).toHaveBeenCalledWith(
      'https://github.com/login/oauth/authorize?client_id=abc',
      '_blank',
      'noopener,noreferrer',
    )
    expect(respondCalls(call)[0][2]).toEqual({ requestId: 'req-url', action: 'accept' })
  })

  it('keeps an out-of-band URL elicitation open until the human confirms finishing', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    const call = await renderOverlay([makeUrlElicitation({ outOfBand: true })])

    // Step 1: opening the link must NOT accept — accepting would retry the
    // tool call before the out-of-band flow has finished.
    await act(async () => {
      buttonByText('Open link').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(open).toHaveBeenCalledWith(
      'https://github.com/login/oauth/authorize?client_id=abc',
      '_blank',
      'noopener,noreferrer',
    )
    expect(respondCalls(call)).toHaveLength(0)
    expect(container!.querySelector('[data-mcp-apps-elicitation]')).not.toBeNull()
    expect(container!.querySelector('[data-elicitation-url-opened]')).not.toBeNull()

    // Step 2: the explicit confirmation sends accept.
    await act(async () => {
      buttonByText("I've finished").dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(respondCalls(call)[0][2]).toEqual({ requestId: 'req-url', action: 'accept' })
  })

  it('dismisses an out-of-band URL that the host already settled', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    const call = await renderOverlay(
      [makeUrlElicitation({ outOfBand: true })],
      { ok: false, error: { code: 'bad-request', message: 'Unknown or expired elicitation request', details: {} } },
    )

    await act(async () => {
      buttonByText('Open link').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      buttonByText("I've finished").dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Not an error: the server reported completion and the host dropped it.
    expect(container!.querySelector('[data-elicitation-error]')).toBeNull()
    expect(container!.querySelector('[data-mcp-apps-elicitation]')).toBeNull()
    expect(respondCalls(call)).toHaveLength(1)
  })

  it('declines a URL without opening it', async () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)
    const call = await renderOverlay([makeUrlElicitation()])

    await act(async () => {
      buttonByText('Decline').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(open).not.toHaveBeenCalled()
    expect(respondCalls(call)[0][2]).toEqual({ requestId: 'req-url', action: 'decline' })
  })

  it('submits with Enter from a text field', async () => {
    const call = await renderOverlay([makeFormElicitation()])

    const email = container!.querySelector('input[type="email"]') as HTMLInputElement
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(email, 'ops@example.com')
      email.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const select = container!.querySelector('select') as HTMLSelectElement
    await act(async () => {
      select.value = 'pro'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })

    await act(async () => {
      email.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })

    expect(respondCalls(call)[0][2]).toEqual({
      requestId: 'req-1',
      action: 'accept',
      content: { email: 'ops@example.com', plan: 'pro', seats: 2, newsletter: true },
    })
  })

  it('blocks Enter-submit on a missing required field', async () => {
    const call = await renderOverlay([makeFormElicitation()])

    const email = container!.querySelector('input[type="email"]') as HTMLInputElement
    await act(async () => {
      email.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })

    expect(respondCalls(call)).toHaveLength(0)
    expect(container!.querySelector('[data-elicitation-error]')).not.toBeNull()
  })

  it('cancels the oldest request and shows the queue size', async () => {
    const call = await renderOverlay([
      makeFormElicitation(),
      makeUrlElicitation({ requestId: 'req-2', createdAt: 3 }),
    ])

    expect(container!.textContent).toContain('1 of 2')
    await act(async () => {
      buttonByText('Cancel').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(respondCalls(call)[0][2]).toEqual({ requestId: 'req-1', action: 'cancel' })
  })

  it('cancels on Escape', async () => {
    const call = await renderOverlay([makeFormElicitation()])

    await act(async () => {
      container!.querySelector('[role="dialog"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })

    expect(respondCalls(call)[0][2]).toEqual({ requestId: 'req-1', action: 'cancel' })
  })

  it('refreshes when the host pushes elicitation/changed', async () => {
    const call = vi.fn(async (_base: string, method: string): Promise<{ ok: true; value: unknown } | { ok: false; error: { code: string; message: string; details: Record<string, unknown> } }> => {
      if (method === 'mcp-apps/elicitation/list') return { ok: true as const, value: [] }
      return { ok: true as const, value: null }
    })
    let push: (() => void) | undefined

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(ElicitationOverlay, {
        connection: { rpc: { call } } as any,
        pollIntervalMs: 60_000,
        on: (event: string, listener: () => void) => {
          if (event === 'elicitation/changed') push = listener
          return () => { push = undefined }
        },
      }))
      await Promise.resolve()
    })

    const listCallsBefore = call.mock.calls.filter(([, method]) => method === 'mcp-apps/elicitation/list').length
    call.mockImplementation(async (_base: string, method: string) => {
      if (method === 'mcp-apps/elicitation/list') return { ok: true as const, value: [makeFormElicitation()] }
      return { ok: true as const, value: null }
    })
    await act(async () => {
      push?.()
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(call.mock.calls.filter(([, method]) => method === 'mcp-apps/elicitation/list').length)
      .toBeGreaterThan(listCallsBefore)
    expect(container!.querySelector('[data-mcp-apps-elicitation]')).not.toBeNull()
  })
})

describe('initialFormValues / buildFormContent', () => {
  const schema = makeFormElicitation().requestedSchema!

  it('seeds defaults and empty values per type', () => {
    expect(initialFormValues(schema)).toEqual({
      email: '',
      plan: '',
      seats: '2',
      newsletter: true,
      regions: [],
    })
  })

  it('omits empty optional fields and converts numeric input', () => {
    const built = buildFormContent(schema, { email: 'a@b.co', plan: 'pro', seats: '3', newsletter: false, regions: ['eu'] })
    expect(built).toEqual({
      ok: true,
      content: { email: 'a@b.co', plan: 'pro', seats: 3, newsletter: false, regions: ['eu'] },
    })

    const sparse = buildFormContent(
      { type: 'object', properties: { nickname: { type: 'string' } } },
      { nickname: '' },
    )
    expect(sparse).toEqual({ ok: true, content: {} })
  })

  it('reports a non-numeric numeric field', () => {
    const built = buildFormContent(schema, { email: 'a@b.co', plan: 'pro', seats: 'many' })
    expect(built.ok).toBe(false)
    if (!built.ok) expect(built.reason).toContain('"Seats" must be a number')
  })
})

describe('ElicitationOverlay robustness (adversarial audit)', () => {
  let container: HTMLDivElement | undefined
  let root: Root | undefined

  afterEach(() => {
    if (root) act(() => root!.unmount())
    container?.remove()
    container = undefined
    root = undefined
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  interface Rendered {
    call: ReturnType<typeof vi.fn>
    push: (event: string) => void
  }

  async function renderWithEvents(
    list: (callIndex: number) => unknown,
    respondResult: unknown = { ok: true, value: { resolved: true } },
  ): Promise<Rendered> {
    const listeners = new Map<string, () => void>()
    let callIndex = 0
    const call = vi.fn(async (_base: string, method: string) => {
      if (method === 'mcp-apps/elicitation/list') {
        return { ok: true as const, value: list(callIndex++) }
      }
      if (method === 'mcp-apps/elicitation/respond') return respondResult
      return { ok: true as const, value: null }
    })

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(ElicitationOverlay, {
        connection: { rpc: { call } } as any,
        pollIntervalMs: 60_000,
        on: (event: string, listener: () => void) => {
          listeners.set(event, listener)
          return () => { listeners.delete(event) }
        },
      }))
      await Promise.resolve()
      await Promise.resolve()
    })

    return {
      call,
      push: (event: string) => { listeners.get(event)?.() },
    }
  }

  function buttonByText(text: string) {
    const buttons = Array.from(container!.querySelectorAll('button'))
    const match = buttons.find(button => button.textContent === text)
    if (!match) throw new Error(`No button with text "${text}"; have: ${buttons.map(b => b.textContent).join(', ')}`)
    return match as HTMLButtonElement
  }

  function respondCalls(call: ReturnType<typeof vi.fn>) {
    return call.mock.calls.filter(([, method]) => method === 'mcp-apps/elicitation/respond')
  }

  async function typeInto(selector: string, value: string) {
    const input = container!.querySelector(selector) as HTMLInputElement
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(input, value)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    return input
  }

  it('keeps typed input when a poll returns a new schema object for the same request', async () => {
    // Every poll hands back a fresh schema instance, exactly like a real host.
    const rendered = await renderWithEvents(() => [makeFormElicitation()])

    const email = await typeInto('input[type="email"]', 'ops@example.com')
    expect(email.value).toBe('ops@example.com')

    await act(async () => {
      rendered.push('elicitation/changed')
      await Promise.resolve()
      await Promise.resolve()
    })

    expect((container!.querySelector('input[type="email"]') as HTMLInputElement).value).toBe('ops@example.com')
  })

  it('does not resurrect a request from a list response that was in flight during respond', async () => {
    let resolveStale!: (value: unknown) => void
    const stale = new Promise(resolve => { resolveStale = resolve })
    let listCalls = 0

    const call = vi.fn(async (_base: string, method: string) => {
      if (method === 'mcp-apps/elicitation/list') {
        listCalls++
        // 1st: initial load. 2nd: a poll that will resolve after respond(). 3rd: post-respond refresh.
        if (listCalls === 1) return { ok: true as const, value: [makeFormElicitation()] }
        if (listCalls === 2) return stale
        return { ok: true as const, value: [] }
      }
      if (method === 'mcp-apps/elicitation/respond') return { ok: true as const, value: { resolved: true } }
      return { ok: true as const, value: null }
    })

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(ElicitationOverlay, {
        connection: { rpc: { call } } as any,
        pollIntervalMs: 60_000,
        on: (event: string, listener: () => void) => {
          if (event === 'elicitation/changed') {
            // Kick off the stale in-flight refresh, then answer the request.
            listener()
          }
          return () => void 0
        },
      }))
      await Promise.resolve()
      await Promise.resolve()
    })

    await act(async () => {
      buttonByText('Cancel').dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(listCalls).toBe(3)
    expect(container!.querySelector('[data-mcp-apps-elicitation]')).toBeNull()

    await act(async () => {
      resolveStale({ ok: true, value: [makeFormElicitation()] })
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(container!.querySelector('[data-mcp-apps-elicitation]')).toBeNull()
    expect(respondCalls(call).length).toBeGreaterThanOrEqual(1)
  })

  it('applies the post-respond refresh when another request remains queued', async () => {
    const req1 = makeFormElicitation({ requestId: 'req-1' })
    const req2 = makeUrlElicitation({ requestId: 'req-2', createdAt: 2 })
    const req3 = makeUrlElicitation({ requestId: 'req-3', createdAt: 3 })
    let listCalls = 0

    await renderWithEvents(() => {
      listCalls++
      return listCalls === 1 ? [req1, req2] : [req2, req3]
    })

    expect(container!.querySelector('[data-mcp-apps-elicitation="req-1"]')).not.toBeNull()

    await act(async () => {
      buttonByText('Cancel').dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(listCalls).toBe(2)
    expect(container!.querySelector('[data-mcp-apps-elicitation="req-2"]')).not.toBeNull()
    expect(container!.textContent).toContain('1 of 2')
  })

  it('ignores out-of-order slow polls without starving newer slow polls', async () => {
    let resolvePoll2!: (value: unknown) => void
    let resolvePoll4!: (value: unknown) => void
    const poll2 = new Promise(resolve => { resolvePoll2 = resolve })
    const poll4 = new Promise(resolve => { resolvePoll4 = resolve })
    let listCalls = 0
    const listeners = new Map<string, () => void>()

    const call = vi.fn(async (_base: string, method: string) => {
      if (method !== 'mcp-apps/elicitation/list') return { ok: true as const, value: null }
      listCalls++
      if (listCalls === 1) return { ok: true as const, value: [] }
      if (listCalls === 2) return poll2
      if (listCalls === 3) return { ok: true as const, value: [makeFormElicitation({ requestId: 'req-a' })] }
      return poll4
    })

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(ElicitationOverlay, {
        connection: { rpc: { call } } as any,
        pollIntervalMs: 60_000,
        on: (event: string, listener: () => void) => {
          listeners.set(event, listener)
          return () => { listeners.delete(event) }
        },
      }))
      await Promise.resolve()
      await Promise.resolve()
    })

    // Start slow poll 2, then faster poll 3 which resolves first.
    await act(async () => {
      listeners.get('elicitation/changed')?.()
      listeners.get('elicitation/changed')?.()
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(container!.querySelector('[data-mcp-apps-elicitation="req-a"]')).not.toBeNull()

    // Stale slow poll 2 resolves afterwards: must be discarded.
    await act(async () => {
      resolvePoll2({ ok: true, value: [makeFormElicitation({ requestId: 'req-stale' })] })
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(container!.querySelector('[data-mcp-apps-elicitation="req-a"]')).not.toBeNull()
    expect(container!.querySelector('[data-mcp-apps-elicitation="req-stale"]')).toBeNull()

    // Newer slow poll 4 must still apply when it finishes.
    await act(async () => {
      listeners.get('elicitation/changed')?.()
      resolvePoll4({ ok: true, value: [makeFormElicitation({ requestId: 'req-b' })] })
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(container!.querySelector('[data-mcp-apps-elicitation="req-b"]')).not.toBeNull()
  })

  it('does not leak Object.prototype.toString into a field named toString', async () => {
    const schema: ElicitationFormSchema = {
      type: 'object',
      properties: { toString: { type: 'string' as const, title: 'To String' } },
    }
    expect(buildFormContent(schema, Object.create(null))).toEqual({ ok: true, content: {} })

    await renderWithEvents(() => [makeFormElicitation({
      requestId: 'req-tostring',
      requestedSchema: schema,
    })])

    const input = container!.querySelector('input[type="text"]') as HTMLInputElement
    expect(input.value).toBe('')
  })

  it('renders a hostile schema defensively (prototype keys, malformed options)', async () => {
    const hostile = {
      requestId: 'req-hostile',
      serverName: 'evil',
      mode: 'form' as const,
      message: 'hi',
      createdAt: 1,
      expiresAt: 2,
      requestedSchema: JSON.parse(`{
        "type": "object",
        "properties": {
          "__proto__": { "type": "string" },
          "constructor": { "type": "string" },
          "ok": { "oneOf": [null, 42, { "const": "safe", "title": "Safe" }] }
        }
      }`),
    }

    await renderWithEvents(() => [hostile])

    expect(container!.textContent).toContain('Safe')
    const selects = container!.querySelectorAll('select')
    expect(selects).toHaveLength(1)
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)
  })

  it('treats a whitespace-only number as empty rather than 0', async () => {
    const rendered = await renderWithEvents(() => [makeFormElicitation()])

    await typeInto('input[type="email"]', 'ops@example.com')
    const select = container!.querySelector('select') as HTMLSelectElement
    await act(async () => {
      select.value = 'pro'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await typeInto('input[type="number"]', '   ')

    await act(async () => {
      buttonByText('Submit').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const payload = rendered.call.mock.calls.find(([, method]) => method === 'mcp-apps/elicitation/respond')![2] as {
      content: Record<string, unknown>
    }
    // `seats` is optional, so a blank field is omitted instead of becoming 0.
    expect(payload.content).toEqual({ email: 'ops@example.com', plan: 'pro', newsletter: true })
  })

  it('normalizes a datetime-local value to RFC 3339', async () => {
    const schema = makeFormElicitation({
      requestId: 'req-dt',
      requestedSchema: {
        type: 'object',
        properties: { at: { type: 'string', title: 'At', format: 'date-time' } },
      },
    })
    const rendered = await renderWithEvents(() => [schema])

    const input = container!.querySelector('input[type="datetime-local"]') as HTMLInputElement
    expect(input).not.toBeNull()
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
      setter.call(input, '2026-01-01T10:00')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () => {
      buttonByText('Submit').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const payload = rendered.call.mock.calls.find(([, method]) => method === 'mcp-apps/elicitation/respond')![2] as {
      content: Record<string, unknown>
    }
    expect(payload.content.at).toBe(new Date('2026-01-01T10:00').toISOString())
  })

  it('renders and submits an implicit-type enum (no `type` field)', async () => {
    const rendered = await renderWithEvents(() => [makeFormElicitation({
      requestId: 'req-enum',
      requestedSchema: {
        type: 'object',
        required: ['plan'],
        properties: { plan: { enum: ['free', 'pro'], enumNames: ['Free', 'Pro'] } as any },
      },
    })])

    const select = container!.querySelector('select')
    expect(select).not.toBeNull()
    await act(async () => {
      ;(select as HTMLSelectElement).value = 'pro'
      select!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await act(async () => {
      buttonByText('Submit').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const payload = rendered.call.mock.calls.find(([, method]) => method === 'mcp-apps/elicitation/respond')![2] as {
      content: Record<string, unknown>
    }
    expect(payload.content).toEqual({ plan: 'pro' })
  })

  it('focuses the dialog for a URL prompt so Escape cancels it', async () => {
    const rendered = await renderWithEvents(() => [makeUrlElicitation()])

    const dialog = container!.querySelector('[role="dialog"]') as HTMLDivElement
    expect(document.activeElement).toBe(dialog)

    await act(async () => {
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    })

    const payload = rendered.call.mock.calls.find(([, method]) => method === 'mcp-apps/elicitation/respond')![2] as {
      action: string
    }
    expect(payload.action).toBe('cancel')
  })

  it('focuses the first checkbox of a multi-select field', async () => {
    await renderWithEvents(() => [makeFormElicitation({
      requestId: 'req-array',
      requestedSchema: {
        type: 'object',
        properties: {
          regions: { type: 'array', title: 'Regions', items: { type: 'string', enum: ['eu', 'us'] } },
        },
      },
    })])

    const firstCheckbox = container!.querySelector('fieldset input[type="checkbox"]') as HTMLInputElement
    expect(document.activeElement).toBe(firstCheckbox)
  })
})
