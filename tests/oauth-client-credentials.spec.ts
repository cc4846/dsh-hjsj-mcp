import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { auth } from '@modelcontextprotocol/sdk/client/auth.js'
import { OAuthTokenStore } from '../src/transports/oauth-token-store'
import { ClientCredentialsOAuthProvider } from '../src/transports/oauth-provider'
import { ServerPool } from '../src/transports/server-pool'
import type { Config } from '../src/config'

let homeDir = ''
/** getDshDataDir() prefers DSH_HOME, so isolating homedir() alone is not enough. */
let previousDshHome: string | undefined

;(globalThis as any).__PKG_VERSION__ = '0.0.0-test'

// The token store resolves through getDshDataDir() (DSH_HOME, else homedir());
// isolate both and point them at the same temp dir so these tests never touch
// the real store, with or without DSH_HOME in the environment.
vi.mock('node:os', async importOriginal => {
  const actual = await importOriginal<typeof import('node:os')>()
  return { ...actual, homedir: () => homeDir }
})

beforeEach(() => {
  homeDir = mkdtempSync(join(tmpdir(), 'dsh-mcp-apps-cc-test-'))
  previousDshHome = process.env.DSH_HOME
  process.env.DSH_HOME = join(homeDir, '.dsh')
})

afterEach(() => {
  rmSync(homeDir, { recursive: true, force: true })
  if (previousDshHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousDshHome
  vi.restoreAllMocks()
})

function makeProvider(store = new OAuthTokenStore(), scopes?: string[]) {
  return new ClientCredentialsOAuthProvider('m2m', {
    clientId: 'client-abc',
    clientSecret: 'secret-xyz',
    scopes,
  }, store)
}

describe('ClientCredentialsOAuthProvider', () => {
  it('is a non-interactive provider: no redirect URL, client_credentials token request', () => {
    const provider = makeProvider(new OAuthTokenStore(), ['read', 'write'])

    expect(provider.redirectUrl).toBeUndefined()
    expect(provider.clientMetadata.grant_types).toEqual(['client_credentials'])
    expect(provider.clientInformation()).toEqual({ client_id: 'client-abc', client_secret: 'secret-xyz' })

    const params = provider.prepareTokenRequest(provider.clientMetadata.scope)
    expect(params.get('grant_type')).toBe('client_credentials')
    expect(params.get('scope')).toBe('read write')
  })

  it('persists tokens through the shared store, including their expiry', () => {
    const store = new OAuthTokenStore()
    const provider = makeProvider(store)

    expect(provider.tokens()).toBeUndefined()
    provider.saveTokens({ access_token: 'at-1', token_type: 'Bearer', expires_in: 3600, scope: 'read' })

    const stored = store.getTokens('m2m')
    expect(stored).toMatchObject({ accessToken: 'at-1', tokenType: 'Bearer', scope: 'read' })
    expect(stored!.expiresAt).toBeGreaterThan(Date.now())

    const wire = provider.tokens()!
    expect(wire.access_token).toBe('at-1')
    expect(wire.expires_in).toBeGreaterThan(3500)

    provider.invalidateCredentials('tokens')
    expect(provider.tokens()).toBeUndefined()
  })

  it('requires both a client id and a client secret', () => {
    expect(() => new ClientCredentialsOAuthProvider('m2m', { clientId: 'abc' })).toThrow(/clientSecret/)
    expect(() => new ClientCredentialsOAuthProvider('m2m', { clientSecret: 'xyz' })).toThrow(/clientId/)
  })
})

/** A tiny OAuth authorization server + protected-resource metadata endpoint. */
async function startAuthServer() {
  const tokenRequests: { authorization?: string; body: string }[] = []
  const answers: { access_token: string }[] = []
  let issuer = ''

  const handler = (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? '/', issuer)

    if (url.pathname === '/.well-known/oauth-protected-resource') {
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({
        resource: `${issuer}/mcp`,
        authorization_servers: [issuer],
      }))
      return
    }

    if (url.pathname === '/.well-known/oauth-authorization-server') {
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({
        issuer,
        authorization_endpoint: `${issuer}/authorize`,
        token_endpoint: `${issuer}/token`,
        response_types_supported: ['code'],
        grant_types_supported: ['client_credentials'],
        token_endpoint_auth_methods_supported: ['client_secret_basic'],
      }))
      return
    }

    if (url.pathname === '/token' && req.method === 'POST') {
      let body = ''
      req.on('data', chunk => { body += chunk })
      req.on('end', () => {
        tokenRequests.push({ authorization: req.headers.authorization, body })
        const next = answers.shift() ?? { access_token: `at-${tokenRequests.length}` }
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({
          ...next,
          token_type: 'Bearer',
          expires_in: 3600,
        }))
      })
      return
    }

    res.writeHead(404).end('not found')
  }

  const server = createServer(handler)
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('no server address')
  issuer = `http://127.0.0.1:${address.port}`

  return {
    issuer,
    tokenRequests,
    answers,
    close: () => new Promise<void>(resolve => server.close(() => resolve())),
  }
}

describe('client_credentials token flow', () => {
  it('fetches a token with client_secret_basic and no browser step, then re-fetches on demand', async () => {
    const authServer = await startAuthServer()
    try {
      const store = new OAuthTokenStore()
      const provider = makeProvider(store)

      const result = await auth(provider, { serverUrl: `${authServer.issuer}/mcp` })
      expect(result).toBe('AUTHORIZED')
      expect(store.getTokens('m2m')?.accessToken).toBe('at-1')

      const [firstRequest] = authServer.tokenRequests
      expect(firstRequest.body).toContain('grant_type=client_credentials')
      expect(firstRequest.authorization).toBe(`Basic ${Buffer.from('client-abc:secret-xyz').toString('base64')}`)

      // A 401 mid-session re-enters the same non-interactive path: a fresh
      // token request replaces the stored one.
      authServer.answers.push({ access_token: 'at-2' })
      const again = await auth(provider, { serverUrl: `${authServer.issuer}/mcp` })
      expect(again).toBe('AUTHORIZED')
      expect(store.getTokens('m2m')?.accessToken).toBe('at-2')
      expect(authServer.tokenRequests).toHaveLength(2)
    } finally {
      await authServer.close()
    }
  })
})

describe('ServerPool client_credentials wiring', () => {
  function makeConfig(oauth: Config['servers'][string] extends never ? never : any, extra: Partial<Config> = {}): Config {
    return {
      servers: {
        m2m: {
          transport: 'streamable-http',
          url: 'https://m2m.example.com/mcp',
          oauth,
        },
      },
      ...extra,
    }
  }

  it('connects without externalUrl and without waiting for stored tokens', async () => {
    const remote = await import('../src/transports/remote')
    const transportSpy = vi.spyOn(remote, 'createRemoteTransport').mockImplementation(() => {
      throw new Error('transport-attempted')
    })

    const pool = new ServerPool({} as any, makeConfig({
      grantType: 'client_credentials',
      clientId: 'client-abc',
      clientSecret: 'secret-xyz',
    }), { syncServerTools: vi.fn(), evictServer: vi.fn(), getUiToolsSnapshot: () => [], getToolCounts: () => ({ toolCount: 0, uiToolCount: 0 }), getToolSummaries: () => [] } as any)

    // No stored tokens and no externalUrl: the client_credentials server must
    // still attempt the connection (the SDK fetches a token on 401), unlike an
    // authorization_code server which waits for the browser flow.
    await expect(pool.startServer('m2m', (pool as any).config.servers.m2m)).rejects.toThrow('transport-attempted')
    expect(transportSpy).toHaveBeenCalledTimes(1)
    expect((transportSpy.mock.calls[0][1] as { redirectUrl?: unknown }).redirectUrl).toBeUndefined()

    const status = pool.getStatusSnapshot().find(s => s.name === 'm2m')
    expect(status?.oauth).toEqual({ state: 'unauthenticated', grantType: 'client_credentials' })
  })

  it('waits for the browser flow instead for an authorization_code server without tokens', async () => {
    const remote = await import('../src/transports/remote')
    const transportSpy = vi.spyOn(remote, 'createRemoteTransport').mockImplementation(() => {
      throw new Error('transport-attempted')
    })

    const pool = new ServerPool({} as any, makeConfig({ clientId: 'client-abc', clientSecret: 'secret-xyz' }),
      { syncServerTools: vi.fn(), evictServer: vi.fn(), getUiToolsSnapshot: () => [], getToolCounts: () => ({ toolCount: 0, uiToolCount: 0 }), getToolSummaries: () => [] } as any)

    await expect(pool.startServer('m2m', (pool as any).config.servers.m2m)).resolves.toBeUndefined()
    expect(transportSpy).not.toHaveBeenCalled()
  })

  it('rejects the browser authorize endpoints for a client_credentials server', async () => {
    const pool = new ServerPool({} as any, makeConfig({
      grantType: 'client_credentials',
      clientId: 'client-abc',
      clientSecret: 'secret-xyz',
    }), { syncServerTools: vi.fn(), evictServer: vi.fn(), getUiToolsSnapshot: () => [], getToolCounts: () => ({ toolCount: 0, uiToolCount: 0 }), getToolSummaries: () => [] } as any)

    await expect(pool.getAuthorizeUrl('m2m')).rejects.toThrow(/client_credentials/)
    await expect(pool.completeOAuthCallback('m2m', 'code', 'state')).rejects.toThrow(/client_credentials/)
  })

  it('expands ${VAR} in clientSecret and redacts it from surfaced errors', () => {
    process.env.M2M_SECRET = 'super-secret-token'
    try {
      const config: Config = makeConfig({
        grantType: 'client_credentials',
        clientId: 'client-abc',
        clientSecret: '${M2M_SECRET}',
      })
      ;(config.servers.m2m as { allowedVars?: string[] }).allowedVars = ['M2M_SECRET']

      const pool = new ServerPool({} as any, config, { syncServerTools: vi.fn(), evictServer: vi.fn(), getUiToolsSnapshot: () => [], getToolCounts: () => ({ toolCount: 0, uiToolCount: 0 }), getToolSummaries: () => [] } as any)

      const provider = (pool as any).getOrCreateOAuthProvider('m2m', {
        grantType: 'client_credentials',
        clientId: 'client-abc',
        clientSecret: '${M2M_SECRET}',
      })
      expect(provider.clientInformation().client_secret).toBe('super-secret-token')

      const sanitized = pool.sanitizeError('m2m', new Error('token request failed for super-secret-token (401)'))
      expect(sanitized).not.toContain('super-secret-token')
      expect(sanitized).toContain('[redacted]')
    } finally {
      delete process.env.M2M_SECRET
    }
  })

  it('fails closed when a secret-shaped ${VAR} is not allow-listed', () => {
    process.env.M2M_SECRET = 'super-secret-token'
    try {
      const pool = new ServerPool({} as any, makeConfig({
        grantType: 'client_credentials',
        clientId: 'client-abc',
        clientSecret: '${M2M_SECRET}',
      }), { syncServerTools: vi.fn(), evictServer: vi.fn(), getUiToolsSnapshot: () => [], getToolCounts: () => ({ toolCount: 0, uiToolCount: 0 }), getToolSummaries: () => [] } as any)

      expect(() => (pool as any).getOrCreateOAuthProvider('m2m', {
        grantType: 'client_credentials',
        clientId: 'client-abc',
        clientSecret: '${M2M_SECRET}',
      })).toThrow(/clientSecret/)
    } finally {
      delete process.env.M2M_SECRET
    }
  })
})
