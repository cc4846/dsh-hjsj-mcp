import { describe, it, expect, vi } from 'vitest'
import { ServerToolManager, type ResourceSummary } from '../src/tool-manager'
import { AppSessionStore } from '../src/session-store'

function createManager() {
  const registered: Array<{ name: string; description: string; execute: (args: unknown) => Promise<any> }> = []
  const disposed = new Set<string>()
  const toolsService = {
    register: vi.fn((definition: any) => {
      registered.push(definition)
      return vi.fn(() => {
        disposed.add(definition.name)
      })
    }),
  }
  const manager = new ServerToolManager(toolsService as any, new AppSessionStore())
  const byName = (name: string) => registered.find(definition => definition.name === name)!
  return { manager, registered, disposed, byName }
}

const RESOURCES: ResourceSummary[] = [
  {
    uri: 'hrms://officer/appointment-form/query-rules',
    name: '干部任免表查询规则',
    description: '生成查询参数前必须读取的规则说明',
    mimeType: 'text/markdown',
  },
  {
    uri: 'ui://hjsj/rich-view/app.html',
    name: 'Rich view app',
    description: 'Interactive app document',
    mimeType: 'text/html',
  },
]

describe('ServerToolManager resource tools', () => {
  it('installs the generic list/read pair on the first resource sync', () => {
    const { manager, registered, byName } = createManager()
    manager.syncServerResources('hcm', { readResource: vi.fn() } as any, RESOURCES)

    expect(registered.map(definition => definition.name)).toEqual(['list_mcp_resources', 'read_mcp_resource'])
    expect(byName('read_mcp_resource').description).toContain('ReadMcpResource')
  })

  it('lists resources from every server and filters ui:// documents', async () => {
    const { manager, byName } = createManager()
    manager.syncServerResources('hcm', { readResource: vi.fn() } as any, RESOURCES)
    manager.syncServerResources('other', { readResource: vi.fn() } as any, [
      { uri: 'file:///notes.md', name: 'Notes', mimeType: 'text/markdown' },
    ])

    const result = await byName('list_mcp_resources').execute({})
    const text = result.content[0].text as string
    expect(text).toContain('hrms://officer/appointment-form/query-rules')
    expect(text).toContain('file:///notes.md')
    expect(text).not.toContain('ui://hjsj/rich-view/app.html')
  })

  it('narrows the listing to one server when asked', async () => {
    const { manager, byName } = createManager()
    manager.syncServerResources('hcm', { readResource: vi.fn() } as any, RESOURCES)
    manager.syncServerResources('other', { readResource: vi.fn() } as any, [{ uri: 'file:///notes.md' }])

    const text = (await byName('list_mcp_resources').execute({ server: 'other' })).content[0].text as string
    expect(text).toContain('file:///notes.md')
    expect(text).not.toContain('hrms://officer')
  })

  it('reads a listed resource through resources/read and returns its text', async () => {
    const { manager, byName } = createManager()
    const client = {
      readResource: vi.fn(async () => ({
        contents: [{ uri: RESOURCES[0].uri, mimeType: 'text/markdown', text: '# 查询规则\n先确认姓名。' }],
      })),
    } as any
    manager.syncServerResources('hcm', client, RESOURCES)

    const result = await byName('read_mcp_resource').execute({ server: 'hcm', uri: RESOURCES[0].uri })
    expect(client.readResource).toHaveBeenCalledWith({ uri: RESOURCES[0].uri })
    expect(result.content[0]).toEqual({ type: 'text', text: '# 查询规则\n先确认姓名。' })
  })

  it('surfaces the server error for an unknown URI instead of validating locally', async () => {
    const { manager, byName } = createManager()
    const client = {
      readResource: vi.fn(async () => { throw new Error('Resource not found: hrms://other/x') }),
    } as any
    manager.syncServerResources('hcm', client, RESOURCES)

    await expect(byName('read_mcp_resource').execute({ server: 'hcm', uri: 'hrms://other/x' }))
      .rejects.toThrow(/Resource not found/)
  })

  it('rejects an unknown server and names the ones that have resources', async () => {
    const { manager, byName } = createManager()
    manager.syncServerResources('hcm', { readResource: vi.fn() } as any, RESOURCES)

    await expect(byName('read_mcp_resource').execute({ server: 'nope', uri: RESOURCES[0].uri }))
      .rejects.toThrow(/Unknown MCP server "nope".*hcm/)
  })

  it('picks up resources added without a list_changed notification', async () => {
    const { manager, byName } = createManager()
    const live = [{ uri: RESOURCES[0].uri, name: 'rules' }]
    const client = {
      readResource: vi.fn(),
      listResources: vi.fn(async () => ({ resources: live })),
    } as any
    manager.syncServerResources('hcm', client, live)
    live.push({ uri: 'hrms://officer/appointment-form/query-rules-v2', name: 'rules v2' })

    const text = (await byName('list_mcp_resources').execute({})).content[0].text as string
    expect(text).toContain('query-rules-v2')
  })

  it('reads straight through without relisting when the URI is new', async () => {
    const { manager, byName } = createManager()
    const client = {
      readResource: vi.fn(async () => ({ contents: [{ uri: 'hrms://late/rule', text: 'late rule' }] })),
      listResources: vi.fn(async () => ({ resources: [RESOURCES[0]] })),
    } as any
    manager.syncServerResources('hcm', client, [RESOURCES[0]])

    const result = await byName('read_mcp_resource').execute({ server: 'hcm', uri: 'hrms://late/rule' })
    expect(result.content[0].text).toBe('late rule')
    expect(client.listResources).not.toHaveBeenCalled()
  })

  it('keeps the last good catalog when a live listing fails', async () => {
    const { manager, byName } = createManager()
    const client = {
      readResource: vi.fn(),
      listResources: vi.fn(async () => { throw new Error('boom') }),
    } as any
    manager.syncServerResources('hcm', client, [RESOURCES[0]])

    const text = (await byName('list_mcp_resources').execute({})).content[0].text as string
    expect(text).toContain('hrms://officer/appointment-form/query-rules')
  })

  it('lists resource templates separately from concrete resources', async () => {
    const { manager, byName } = createManager()
    manager.syncServerResources('hcm', { readResource: vi.fn() } as any, [RESOURCES[0]], [
      { uriTemplate: 'hrms://officer/{employeeNo}/profile', name: '员工档案', description: '按工号读取' },
    ])

    const text = (await byName('list_mcp_resources').execute({})).content[0].text as string
    expect(text).toContain('hrms://officer/{employeeNo}/profile')
    expect(text).toContain('templates')
  })

  it('keeps a server that only publishes templates', async () => {
    const { manager, registered, byName } = createManager()
    manager.syncServerResources('hcm', { readResource: vi.fn() } as any, [], [
      { uriTemplate: 'hrms://officer/{employeeNo}/profile' },
    ])

    expect(registered).toHaveLength(2)
    const text = (await byName('list_mcp_resources').execute({})).content[0].text as string
    expect(text).toContain('hrms://officer/{employeeNo}/profile')
  })

  it('does not re-register when a sync repeats the same catalog', () => {
    const { manager, registered } = createManager()
    const client = { readResource: vi.fn() } as any
    manager.syncServerResources('hcm', client, RESOURCES)
    manager.syncServerResources('hcm', client, RESOURCES)

    expect(registered).toHaveLength(2)
  })

  it('drops the tools once no server has resources left', () => {
    const { manager, disposed } = createManager()
    const client = { readResource: vi.fn() } as any
    manager.syncServerResources('hcm', client, RESOURCES)
    manager.syncServerResources('hcm', client, [RESOURCES[1]])

    expect(disposed.has('list_mcp_resources')).toBe(true)
    expect(disposed.has('read_mcp_resource')).toBe(true)
  })
})
