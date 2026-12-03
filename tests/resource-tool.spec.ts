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
  return { manager, registered, disposed }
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

describe('ServerToolManager resources', () => {
  it('registers a read_resource tool that lists only non-ui resources', () => {
    const { manager, registered } = createManager()
    const client = { readResource: vi.fn() } as any

    manager.syncServerResources('hcm', client, RESOURCES)

    expect(registered).toHaveLength(1)
    expect(registered[0].name).toBe('mcp__hcm__read_resource')
    expect(registered[0].description).toContain('hrms://officer/appointment-form/query-rules')
    expect(registered[0].description).toContain('干部任免表查询规则')
    expect(registered[0].description).not.toContain('ui://hjsj/rich-view/app.html')
  })

  it('reads a listed resource through resources/read and returns its text', async () => {
    const { manager, registered } = createManager()
    const client = {
      readResource: vi.fn(async () => ({
        contents: [{ uri: RESOURCES[0].uri, mimeType: 'text/markdown', text: '# 查询规则\n先确认姓名。' }],
      })),
    } as any

    manager.syncServerResources('hcm', client, RESOURCES)
    const result = await registered[0].execute({ uri: RESOURCES[0].uri })

    expect(client.readResource).toHaveBeenCalledWith({ uri: RESOURCES[0].uri })
    expect(result.content).toEqual([{ type: 'text', text: '# 查询规则\n先确认姓名。' }])
  })

  it('rejects a URI the server did not publish', async () => {
    const { manager, registered } = createManager()
    const client = { readResource: vi.fn() } as any

    manager.syncServerResources('hcm', client, RESOURCES)

    await expect(registered[0].execute({ uri: 'hrms://other/unknown' })).rejects.toThrow(/Unknown resource/)
    expect(client.readResource).not.toHaveBeenCalled()
  })

  it('does not re-register when the resource list is unchanged', () => {
    const { manager, registered } = createManager()
    const client = { readResource: vi.fn() } as any

    manager.syncServerResources('hcm', client, RESOURCES)
    manager.syncServerResources('hcm', client, RESOURCES.map(resource => ({ ...resource })))

    expect(registered).toHaveLength(1)
  })

  it('replaces the tool when the resource list changes and disposes it on eviction', () => {
    const { manager, registered, disposed } = createManager()
    const client = { readResource: vi.fn() } as any

    manager.syncServerResources('hcm', client, RESOURCES)
    manager.syncServerResources('hcm', client, [
      ...RESOURCES,
      { uri: 'hrms://officer/employee/query-rules', name: '员工查询规则' },
    ])

    expect(registered).toHaveLength(2)
    expect(disposed.has('mcp__hcm__read_resource')).toBe(true)

    manager.syncServerResources('hcm', client, [])
    expect(manager.getUiToolsSnapshot()).toHaveLength(0)
  })

  it('adds no tool when the server publishes no usable resources', () => {
    const { manager, registered } = createManager()
    const client = { readResource: vi.fn() } as any

    manager.syncServerResources('plain', client, [])
    manager.syncServerResources('plain', client, [RESOURCES[1]])

    expect(registered).toHaveLength(0)
  })
})
