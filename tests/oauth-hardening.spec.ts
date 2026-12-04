import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UnauthorizedError } from '@modelcontextprotocol/sdk/client/auth.js'
import { ServerPool } from '../src/transports/server-pool'
import type { Config } from '../src/config'

let homeDir = ''
/** getDshDataDir() prefers DSH_HOME, so isolating homedir() alone is not enough. */
let previousDshHome: string | undefined

// The token store resolves through getDshDataDir() (DSH_HOME, else homedir());
// isolate both and point them at the same temp dir so these tests never touch
// the real store, with or without DSH_HOME in the environment.
vi.mock('node:os', async importOriginal => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: () => homeDir }
})

;(globalThis as any).__PKG_VERSION__ = '0.0.0-test'

beforeEach(() => {
  homeDir = mkdtempSync(join(tmpdir(), 'dsh-mcp-apps-oauth-hardening-'))
  previousDshHome = process.env.DSH_HOME
  process.env.DSH_HOME = join(homeDir, '.dsh')
})

afterEach(() => {
  rmSync(homeDir, { recursive: true, force: true })
  if (previousDshHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousDshHome
  vi.restoreAllMocks()
})

function clientCredentialsConfig(overrides: { clientSecret?: string; allowedVars?: string[] } = {}): Config {
  return {
    servers: {
      m2m: {
        transport: 'streamable-http',
        url: 'https://m2m.example.com/mcp',
        allowedVars: overrides.allowedVars,
        oauth: {
          grantType: 'client_credentials',
          clientId: 'client-abc',
          clientSecret: overrides.clientSecret ?? 'secret-xyz',
        },
      },
    },
  }
}

function makePool(config: Config) {
  return new ServerPool({} as any, config, {
    syncServerTools: vi.fn(),
    evictServer: vi.fn(),
    getUiToolsSnapshot: () => [],
    getToolCounts: () => ({ toolCount: 0, uiToolCount: 0 }),
    getToolSummaries: () => [],
    invokeTool: vi.fn(),
  } as any)
}

describe('OAuth error hygiene (adversarial audit fix 8)', () => {
  it('redacts the HTTP Basic clientId:clientSecret form', () => {
    process.env.M2M_SECRET = 'super-secret-token'
    try {
      const pool = makePool(clientCredentialsConfig({
        clientSecret: '${M2M_SECRET}',
        allowedVars: ['M2M_SECRET'],
      }))

      const basic = Buffer.from('client-abc:super-secret-token').toString('base64')
      const sanitized = pool.sanitizeError('m2m', new Error(`token endpoint rejected Basic ${basic} (401)`))

      expect(sanitized).not.toContain(basic)
      expect(sanitized).toContain('[redacted]')
      // The plain secret form is still redacted too.
      const fromSecret = pool.sanitizeError('m2m', new Error('bad secret super-secret-token'))
      expect(fromSecret).not.toContain('super-secret-token')
    } finally {
      delete process.env.M2M_SECRET
    }
  })
})

describe('client_credentials connect failures (adversarial audit fix 14)', () => {
  it('reports expired rather than authenticated after an UnauthorizedError', async () => {
    const remote = await import('../src/transports/remote')
    vi.spyOn(remote, 'createRemoteTransport').mockReturnValue({
      start: async () => { throw new UnauthorizedError('token rejected') },
      close: async () => void 0,
      send: async () => void 0,
    } as any)

    const config = clientCredentialsConfig()
    const pool = makePool(config)
    // A token from an earlier session is on disk, which is exactly the case
    // where the old code kept reporting `authenticated`.
    ;(pool as any).oauthTokenStore.setTokens('m2m', { accessToken: 'stale-token' })

    await expect(pool.startServer('m2m', config.servers.m2m)).rejects.toThrow(/token rejected/)

    const status = pool.getStatusSnapshot().find(server => server.name === 'm2m')
    expect(status?.oauth).toEqual({ state: 'expired', grantType: 'client_credentials' })
  })
})
