import { describe, it, expect, vi } from 'vitest'
import type { RemoteServerConfig } from '../src/config'
import {
  configuredHeadersFilter,
  resolveRemoteHeaders,
  withConfiguredHeaders,
} from '../src/transports/remote'

function remote(overrides: Partial<RemoteServerConfig> = {}): RemoteServerConfig {
  return { transport: 'streamable-http', url: 'https://mcp.example.com/mcp', ...overrides }
}

function recorder() {
  const calls: Array<{ url: string; headers: Headers }> = []
  const fetchFn = vi.fn(async (url: string | URL, init?: RequestInit) => {
    calls.push({ url: url.toString(), headers: new Headers(init?.headers) })
    return new Response('ok')
  })
  return { calls, fetchFn: fetchFn as unknown as typeof fetch }
}

describe('configuredHeadersFilter', () => {
  it('sends headers to the MCP endpoint origin', () => {
    const send = configuredHeadersFilter(remote())
    expect(send('https://mcp.example.com/.well-known/oauth-protected-resource')).toBe(true)
    expect(send('https://mcp.example.com/mcp')).toBe(true)
  })

  it('withholds headers from another origin unless the server opts in', () => {
    const send = configuredHeadersFilter(remote())
    expect(send('https://auth.example.com/.well-known/oauth-authorization-server')).toBe(false)

    const optedIn = configuredHeadersFilter(remote({ oauth: { forwardHeaders: true } }))
    expect(optedIn('https://auth.example.com/token')).toBe(true)
  })

  it('never sends headers for an unparsable URL', () => {
    expect(configuredHeadersFilter(remote())('not a url')).toBe(false)
  })
})

describe('withConfiguredHeaders', () => {
  it('adds configured headers to a matching request', async () => {
    const { calls, fetchFn } = recorder()
    const wrapped = withConfiguredHeaders(fetchFn, { 'X-MCP-APP-ID': 'HRAI' }, () => true)
    await wrapped('https://mcp.example.com/mcp', { headers: { accept: 'application/json' } })

    expect(calls).toHaveLength(1)
    expect(calls[0]!.headers.get('x-mcp-app-id')).toBe('HRAI')
    expect(calls[0]!.headers.get('accept')).toBe('application/json')
  })

  it('leaves a request to another origin untouched', async () => {
    const { calls, fetchFn } = recorder()
    const wrapped = withConfiguredHeaders(fetchFn, { 'X-MCP-APP-ID': 'HRAI' }, target => target.startsWith('https://mcp.example.com/'))
    await wrapped('https://auth.example.com/token', { method: 'POST' })

    expect(calls[0]!.headers.get('x-mcp-app-id')).toBeNull()
  })

  it('never overrides a header the SDK set itself (e.g. Basic auth)', async () => {
    const { calls, fetchFn } = recorder()
    const wrapped = withConfiguredHeaders(fetchFn, { authorization: 'Bearer configured' }, () => true)
    await wrapped('https://mcp.example.com/token', { headers: { authorization: 'Basic c2VjcmV0' } })

    expect(calls[0]!.headers.get('authorization')).toBe('Basic c2VjcmV0')
  })

  it('is a no-op when the server configures no headers', async () => {
    const { fetchFn } = recorder()
    expect(withConfiguredHeaders(fetchFn, {}, () => true)).toBe(fetchFn)
  })
})

describe('resolveRemoteHeaders', () => {
  it('expands ${VAR} for a YAML-configured server when the variable is listed in allowedVars', () => {
    const original = process.env.MCP_HEADER_TOKEN
    process.env.MCP_HEADER_TOKEN = 'from-env'
    try {
      const expanded = resolveRemoteHeaders(remote({
        headers: { 'X-Value': '${MCP_HEADER_TOKEN}' },
        allowedVars: ['MCP_HEADER_TOKEN'],
      }))
      expect(expanded['X-Value']).toBe('from-env')
      // UI-managed servers are stored verbatim and never expanded.
      const verbatim = resolveRemoteHeaders(remote({
        headers: { 'X-Value': '${MCP_HEADER_TOKEN}' },
        allowedVars: ['MCP_HEADER_TOKEN'],
        source: 'ui',
      }))
      expect(verbatim['X-Value']).toBe('${MCP_HEADER_TOKEN}')
    } finally {
      if (original === undefined) delete process.env.MCP_HEADER_TOKEN
      else process.env.MCP_HEADER_TOKEN = original
    }
  })
})
