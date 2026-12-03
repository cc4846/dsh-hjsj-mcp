import { describe, it, expect, vi } from 'vitest'
import { createResourceProvider, mcpResourceHost } from '../src/mcp-resource-host'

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

describe('mcpResourceHost', () => {
  it('is undefined when the host does not expose the service', () => {
    expect(mcpResourceHost({})).toBeUndefined()
    expect(mcpResourceHost(undefined)).toBeUndefined()
    expect(mcpResourceHost({ mcpResources: {} })).toBeUndefined()
  })

  it('returns the host service when register is available', () => {
    const register = vi.fn(() => () => undefined)
    const host = mcpResourceHost({ mcpResources: { register } })
    expect(host?.register).toBe(register)
  })
})
