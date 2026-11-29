import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { ElicitationBroker } from '../src/elicitation-store'
import { ServerPool } from '../src/transports/server-pool'
import { ServerToolManager } from '../src/tool-manager'
import { AppSessionStore } from '../src/session-store'
import type { ElicitationSetting } from '../src/config'

const fixturePath = fileURLToPath(new URL('./fixtures/elicitation-server.mjs', import.meta.url))

// `server-pool.ts` reads the package version from this build-time define.
;(globalThis as any).__PKG_VERSION__ = '0.0.0-test'

interface Harness {
  pool: ServerPool
  broker: ElicitationBroker
}

function makeHarness(elicitation: ElicitationSetting): Harness {
  const broker = new ElicitationBroker({ policyFor: () => elicitation, timeoutMs: 10_000 })
  // A real tool manager: `pool.callTool` now routes through
  // `ServerToolManager.invokeTool`, which is the path under test.
  const toolManager = new ServerToolManager(
    { register: () => () => void 0 },
    new AppSessionStore(),
    () => void 0,
    undefined,
    broker,
  )
  const pool = new ServerPool({} as any, {
    servers: {
      fixture: {
        transport: 'stdio',
        command: process.execPath,
        args: [fixturePath],
        elicitation,
        toolCallTimeoutMs: 20_000,
      },
    },
  }, toolManager as any, broker)
  return { pool, broker }
}

function textOf(result: unknown): string {
  const content = (result as { content?: { type?: string; text?: string }[] } | undefined)?.content ?? []
  return content.map(item => item.text ?? '').join('\n')
}

async function waitFor(condition: () => boolean, timeoutMs = 10_000): Promise<void> {
  const start = Date.now()
  while (!condition()) {
    if (Date.now() - start > timeoutMs) throw new Error('waitFor timed out')
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}

describe('elicitation against a real stdio MCP server', () => {
  let harness: Harness | undefined

  afterEach(async () => {
    harness?.broker.dispose()
    await harness?.pool.stopAll()
    harness = undefined
  })
  it('round-trips a form elicitation through the broker', async () => {
    harness = makeHarness('all')
    await harness.pool.startAll()

    const callPromise = harness.pool.callTool('fixture', 'ask_profile') as Promise<unknown>
    await waitFor(() => harness!.broker.list().length === 1)

    const [pending] = harness.broker.list()
    expect(pending.mode).toBe('form')
    expect(pending.serverName).toBe('fixture')
    expect(pending.message).toBe('Tell us about yourself')

    harness.broker.respond(pending.requestId, 'accept', { name: 'Keita', seats: 3 })
    const result = await callPromise
    expect(textOf(result)).toBe('action=accept name=Keita')
  })

  it('returns decline to the server when the human declines', async () => {
    harness = makeHarness('all')
    await harness.pool.startAll()

    const callPromise = harness.pool.callTool('fixture', 'ask_profile') as Promise<unknown>
    await waitFor(() => harness!.broker.list().length === 1)
    harness.broker.respond(harness.broker.list()[0].requestId, 'decline')

    expect(textOf(await callPromise)).toBe('action=decline name=')
  })

  it('surfaces a url elicitation with a validated target', async () => {
    harness = makeHarness('url')
    await harness.pool.startAll()

    const callPromise = harness.pool.callTool('fixture', 'ask_url') as Promise<unknown>
    await waitFor(() => harness!.broker.list().length === 1)

    const [pending] = harness.broker.list()
    expect(pending.mode).toBe('url')
    expect(pending.host).toBe('example.com')
    expect(pending.elicitationId).toBe('fixture-url-1')

    harness.broker.respond(pending.requestId, 'accept')
    expect(textOf(await callPromise)).toBe('action=accept')
  })

  it('does not advertise form capability when the server policy is url-only', async () => {
    harness = makeHarness('url')
    await harness.pool.startAll()

    // The fixture catches the client-side capability rejection and reports it.
    const result = await harness.pool.callTool('fixture', 'ask_profile')
    expect(textOf(result)).toContain('elicit-error')
    expect(harness.broker.list()).toEqual([])
  })

  it('retries a UrlElicitationRequired tool call once after the URL is accepted', async () => {
    harness = makeHarness('all')
    await harness.pool.startAll()

    const callPromise = harness.pool.callTool('fixture', 'needs_url_call') as Promise<unknown>
    await waitFor(() => harness!.broker.list().length === 1)

    const [pending] = harness.broker.list()
    expect(pending.outOfBand).toBe(true)
    expect(pending.elicitationId).toBe('fixture-oob')
    expect(pending.url).toBe('https://example.com/oob')

    await harness.pool.callTool('fixture', 'authorize')
    harness.broker.respond(pending.requestId, 'accept')

    expect(textOf(await callPromise)).toBe('authorized')
  })

  it('rethrows UrlElicitationRequired when the human declines', async () => {
    harness = makeHarness('all')
    await harness.pool.startAll()

    const callPromise = harness.pool.callTool('fixture', 'needs_url_call') as Promise<unknown>
    const rejection = callPromise.catch(err => err)
    await waitFor(() => harness!.broker.list().length === 1)
    harness.broker.respond(harness.broker.list()[0].requestId, 'decline')

    const error = await rejection as { name?: string; message?: string }
    expect(error.message).toContain('URL elicitation')
  })
})
