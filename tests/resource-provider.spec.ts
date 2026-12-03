import { describe, it, expect, vi } from 'vitest'
import { createResourceProvider, registerResourceProvider } from '../src/mcp-resource-host'

function fakeClient() {
  return {
    listResources: vi.fn(async () => ({ resources: [{ uri: 'hrms://officer/query-rules', name: 'rules' }] })),
    listResourceTemplates: vi.fn(async () => ({ resourceTemplates: [{ uriTemplate: 'hrms://officer/{no}' }] })),
    readResource: vi.fn(async ({ uri }: { uri: string }) => ({
      contents: [{ uri, mimeType: 'text/markdown', text: '# rules' }],
    })),
  }
}

describe('createResourceProvider', () => {
  it('routes resources/list to the live connection', async () => {
    const client = fakeClient()
    const provider = createResourceProvider('hcm-mcp', () => client as never)

    const result = await provider.request({ method: 'resources/list' })
    expect(client.listResources).toHaveBeenCalledTimes(1)
    expect(result).toMatchObject({ resources: [{ uri: 'hrms://officer/query-rules' }] })
  })

  it('passes a cursor through and lists templates', async () => {
    const client = fakeClient()
    const provider = createResourceProvider('hcm-mcp', () => client as never)

    await provider.request({ method: 'resources/list', cursor: 'next-page' })
    expect(client.listResources).toHaveBeenCalledWith({ cursor: 'next-page' })

    await provider.request({ method: 'resources/templates/list' })
    expect(client.listResourceTemplates).toHaveBeenCalledWith(undefined)
  })

  it('reads a resource by URI', async () => {
    const client = fakeClient()
    const provider = createResourceProvider('hcm-mcp', () => client as never)

    const result = await provider.request({ method: 'resources/read', uri: 'hrms://officer/query-rules' })
    expect(client.readResource).toHaveBeenCalledWith({ uri: 'hrms://officer/query-rules' })
    expect(result).toMatchObject({ contents: [{ text: '# rules' }] })
  })

  it('resolves the client per request so a reconnect is picked up', async () => {
    const first = fakeClient()
    const second = fakeClient()
    let current = first
    const provider = createResourceProvider('hcm-mcp', () => current as never)

    await provider.request({ method: 'resources/list' })
    current = second
    await provider.request({ method: 'resources/list' })

    expect(first.listResources).toHaveBeenCalledTimes(1)
    expect(second.listResources).toHaveBeenCalledTimes(1)
  })

  it('fails clearly when the server is not connected', async () => {
    const provider = createResourceProvider('hcm-mcp', () => undefined)
    await expect(provider.request({ method: 'resources/read', uri: 'hrms://x' }))
      .rejects.toThrow('MCP server "hcm-mcp" is not connected.')
  })
})

describe('registerResourceProvider', () => {
  it('registers through the injected host service', () => {
    const register = vi.fn(() => () => undefined)
    const provider = createResourceProvider('hrms', () => undefined)
    const ctx = {
      inject: (deps: string[], callback: (inner: { mcpResources?: unknown }) => unknown) => {
        expect(deps).toEqual(['mcpResources'])
        callback({ mcpResources: { register } })
        return { dispose: async () => undefined }
      },
    }

    registerResourceProvider(ctx, 'hrms', provider)

    expect(register).toHaveBeenCalledWith('hrms', provider)
  })

  it('never registers when the host lacks the service', () => {
    const ctx = {
      inject: (_deps: string[], callback: (inner: Record<string, unknown>) => unknown) => {
        callback({})
        return { dispose: async () => undefined }
      },
    }

    expect(() => registerResourceProvider(ctx, 'hrms', createResourceProvider('hrms', () => undefined)))
      .not.toThrow()
  })

  it('disposes the registration fiber once', async () => {
    const dispose = vi.fn(async () => undefined)
    const register = vi.fn(() => () => undefined)
    const ctx = {
      inject: (_deps: string[], callback: (inner: { mcpResources?: unknown }) => unknown) => {
        callback({ mcpResources: { register } })
        return { dispose }
      },
    }

    const release = registerResourceProvider(ctx, 'hrms', createResourceProvider('hrms', () => undefined))
    release()
    release()

    expect(dispose).toHaveBeenCalledTimes(1)
  })
})
