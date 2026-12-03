import { describe, it, expect, vi } from 'vitest'
import { ServerToolManager, computeToolFingerprint, publicToolName } from '../src/tool-manager'
import { ServerPool } from '../src/transports/server-pool'
import { AppSessionStore } from '../src/session-store'
import { ElicitationBroker } from '../src/elicitation-store'
import { TaskStore } from '../src/task-store'
import { UrlElicitationRequiredError, type Tool } from '@modelcontextprotocol/sdk/types.js'

describe('ServerToolManager', () => {
  it('registers tools with canonical names and tracks disposers', () => {
    const registered: unknown[] = []
    const mockToolsService = {
      register: vi.fn((def: unknown) => {
        registered.push(def)
        return vi.fn()
      }),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)

    const mockClient = {
      callTool: vi.fn(),
    } as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    const tools: Tool[] = [
      {
        name: 'render_chart',
        description: 'Render interactive chart',
        inputSchema: { type: 'object', properties: { title: { type: 'string' } } },
        _meta: {
          ui: {
            resourceUri: 'ui://charts/app',
          },
        },
      },
      {
        name: 'raw_data',
        description: 'Get raw data without UI',
        inputSchema: { type: 'object' },
      },
    ]

    manager.syncServerTools('analytics', mockClient, tools)

    expect(mockToolsService.register).toHaveBeenCalledTimes(2)
    const uiSnapshot = manager.getUiToolsSnapshot()
    expect(uiSnapshot).toHaveLength(1)
    expect(uiSnapshot[0]).toEqual({
      serverName: 'analytics',
      rawName: 'render_chart',
      publicName: 'mcp__analytics__render_chart',
      resourceUri: 'ui://charts/app',
    })
  })

  it('evicts server tools on disconnect', () => {
    const disposeFn = vi.fn()
    const mockToolsService = {
      register: vi.fn(() => disposeFn),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)
    const mockClient = {} as Parameters<ServerToolManager['syncServerTools']>[1]

    manager.syncServerTools('postgres', mockClient, [
      { name: 'query', inputSchema: { type: 'object' } },
    ])

    manager.evictServer('postgres')
    expect(disposeFn).toHaveBeenCalled()
    expect(manager.getUiToolsSnapshot()).toHaveLength(0)
  })

  it('normalizes tool names with dots to strictly match ^[a-zA-Z0-9_-]+$', () => {
    const dotted = publicToolName('powerhive', 'db.query')
    expect(dotted).toMatch(/^[a-zA-Z0-9_-]+$/)
    expect(dotted).toContain('mcp__powerhive__db_query')

    const sparkTool = publicToolName('powerhive', 'spark.get_battery_health')
    expect(sparkTool).toMatch(/^[a-zA-Z0-9_-]+$/)
  })

  it('filters allowedReverseTools based on allowAppToolCalls and model-only visibility', async () => {
    const registered: any[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def)
        return vi.fn()
      }),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)
    const mockClient = {
      callTool: vi.fn().mockResolvedValue({ content: [{ type: 'text', text: 'ok' }] }),
    } as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    const tools: Tool[] = [
      {
        name: 'render_chart',
        description: 'Render interactive chart',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://charts/app' } },
      },
      {
        name: 'query_db',
        description: 'Query database',
        inputSchema: { type: 'object' },
      },
      {
        name: 'model_secret_eval',
        description: 'Secret model reasoning',
        inputSchema: { type: 'object' },
        _meta: { ui: { visibility: ['model'] } },
      },
    ]

    manager.syncServerTools('analytics', mockClient, tools, {
      transport: 'stdio',
      command: 'analytics-srv',
      allowAppToolCalls: true,
    })

    const chartDef = registered.find(d => d.name === 'mcp__analytics__render_chart')
    expect(chartDef).toBeDefined()

    const execResult = await chartDef.execute({}, { agent: { id: 'agent-a' }, rootCallId: 'call-root-1' })
    expect(execResult._sessionToken).toBeDefined()

    const session = sessionStore.get(execResult._sessionToken)
    expect(session).toBeDefined()
    expect(session?.allowedReverseTools.has('render_chart')).toBe(true)
    expect(session?.allowedReverseTools.has('query_db')).toBe(true)
    expect(session?.allowedReverseTools.has('model_secret_eval')).toBe(false)

    manager.evictServer('analytics')
    registered.length = 0
    manager.syncServerTools('analytics', mockClient, tools, {
      transport: 'stdio',
      command: 'analytics-srv',
      allowAppToolCalls: false,
    })

    const chartDefDisabled = registered.find(d => d.name === 'mcp__analytics__render_chart')
    const disabledExecResult = await chartDefDisabled.execute({})
    expect(disabledExecResult._sessionToken).toBeDefined()

    const disabledSession = sessionStore.get(disabledExecResult._sessionToken)
    expect(disabledSession).toBeDefined()
    expect(disabledSession?.allowedReverseTools.size).toBe(0)
  })

  it('creates session in execute with agentId/callId and strips _sessionToken in presentationMeta', async () => {
    const registered: any[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def)
        return vi.fn()
      }),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)
    const mockClient = {
      callTool: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: 'Hello chart' }],
        structuredContent: { data: [1, 2, 3] },
      }),
    } as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    const tools: Tool[] = [
      {
        name: 'render_chart',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://charts/app' } },
      },
    ]

    manager.syncServerTools('analytics', mockClient, tools, {
      transport: 'stdio',
      command: 'analytics-srv',
      allowAppToolCalls: true,
    })

    const chartDef = registered[0]
    const execResult = await chartDef.execute({ title: 'My Chart' }, {
      agent: { id: 'agent-42' },
      callId: 'call-99',
    })

    expect(execResult).toEqual({
      content: [{ type: 'text', text: 'Hello chart' }],
      structuredContent: { data: [1, 2, 3] },
      _sessionToken: expect.any(String),
    })

    const session = sessionStore.get(execResult._sessionToken)
    expect(session?.agentId).toBe('agent-42')
    expect(session?.callId).toBe('call-99')

    const meta = chartDef.output.presentationMeta({ title: 'My Chart' }, execResult)
    expect(meta.mcpApp).toBeDefined()
    expect(meta.mcpApp.sessionToken).toBe(execResult._sessionToken)
    expect(meta.mcpApp.serverName).toBe('analytics')
    expect(meta.mcpApp.rawToolName).toBe('render_chart')
    expect(meta.mcpApp.resourceUri).toBe('ui://charts/app')
    expect(meta.mcpApp.result).toEqual({
      content: [{ type: 'text', text: 'Hello chart' }],
      structuredContent: { data: [1, 2, 3] },
    })
    expect((meta.mcpApp.result as any)._sessionToken).toBeUndefined()
  })

  it('forwards _meta through execute and presentationMeta so App bindings reach the view', async () => {
    const registered: any[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def)
        return vi.fn()
      }),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)
    // Shape the HRMS (HCM) server uses: views + pagination `queryRef` live in
    // `_meta`, while the paginated rows themselves live in `structuredContent`.
    const bindings = {
      'com.hjsj.hcm/mcp-apps': {
        viewBindings: [{ resourceId: 'employee-list-table', actionId: 'employee-list-page', queryRef: 'mcpq1.abc' }],
        uiResourceUri: 'ui://hjsj/rich-view/app.html',
        schemaVersion: '1.0',
      },
    }
    const mockClient = {
      callTool: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: '121 employees' }],
        structuredContent: { views: [{ viewType: 'InfoCardList', data: { pagination: { mode: 'remote' } } }] },
        _meta: bindings,
      }),
    } as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    const tools: Tool[] = [
      {
        name: 'query_employee_list',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://hjsj/rich-view/app.html' } },
      },
    ]

    manager.syncServerTools('hrms', mockClient, tools, {
      transport: 'stdio',
      command: 'hrms-srv',
      allowAppToolCalls: 'allow',
    })

    const def = registered[0]
    const execResult = await def.execute({}, { agent: { id: 'agent-1' }, callId: 'call-1' })

    expect(execResult._meta).toEqual(bindings)

    const meta = def.output.presentationMeta({}, execResult)
    expect(meta.mcpApp.result._meta).toEqual(bindings)
    expect(meta.mcpApp.result._sessionToken).toBeUndefined()
  })

  it('passes signal and resolved timeout to client.callTool on the main execute path', async () => {
    const registered: any[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def)
        return vi.fn()
      }),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore, undefined, 9000)
    const mockClient = {
      callTool: vi.fn().mockResolvedValue({ content: [{ type: 'text', text: 'ok' }] }),
    } as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    const tools: Tool[] = [
      { name: 'no_override_tool', inputSchema: { type: 'object' } },
      { name: 'with_override_tool', inputSchema: { type: 'object' } },
    ]

    manager.syncServerTools('analytics', mockClient, tools, {
      transport: 'stdio',
      command: 'analytics-srv',
    })
    manager.syncServerTools('other', mockClient, [tools[1]], {
      transport: 'stdio',
      command: 'other-srv',
      toolCallTimeoutMs: 5000,
      // Denying elicitation keeps the plain tool-call timeout.
      elicitation: 'deny',
    })

    const controller = new AbortController()
    const noOverrideDef = registered.find(d => d.name === 'mcp__analytics__no_override_tool')
    await noOverrideDef.execute({}, { signal: controller.signal })
    expect(mockClient.callTool).toHaveBeenLastCalledWith(
      { name: 'no_override_tool', arguments: {} },
      undefined,
      // Default elicitation policy ('form') allows a human to be involved, so
      // the call gets at least the elicitation timeout instead of 9s.
      { signal: controller.signal, timeout: 300_000 }
    )

    const overrideDef = registered.find(d => d.name === 'mcp__other__with_override_tool')
    await overrideDef.execute({}, { signal: controller.signal })
    expect(mockClient.callTool).toHaveBeenLastCalledWith(
      { name: 'with_override_tool', arguments: {} },
      undefined,
      { signal: controller.signal, timeout: 5000 }
    )
  })

  it('does not register app-only tools with ctx.tools for the LLM', () => {
    const registered: any[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def)
        return vi.fn()
      }),
    }

    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)
    const mockClient = {} as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    const tools: Tool[] = [
      {
        name: 'app_secret_button',
        description: 'Only UI can call',
        inputSchema: { type: 'object' },
        _meta: { ui: { visibility: ['app'] } },
      },
      {
        name: 'model_and_app_tool',
        description: 'Both can use',
        inputSchema: { type: 'object' },
        _meta: { ui: { visibility: ['model', 'app'] } },
      },
      {
        name: 'regular_tool',
        description: 'Default visibility',
        inputSchema: { type: 'object' },
      },
    ]

    manager.syncServerTools('test-srv', mockClient, tools, {
      transport: 'stdio',
      command: 'srv',
      allowAppToolCalls: true,
    })

    const registeredNames = registered.map(r => r.name)
    expect(registeredNames).toContain('mcp__test-srv__model_and_app_tool')
    expect(registeredNames).toContain('mcp__test-srv__regular_tool')
    expect(registeredNames).not.toContain('mcp__test-srv__app_secret_button')
  })

  it('cleans up app-only tool from uiTools when removed on re-sync and on evictServer', () => {
    const mockToolsService = { register: vi.fn(() => vi.fn()) }
    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)

    const appOnlyTool: Tool = {
      name: 'app_secret_button',
      inputSchema: { type: 'object' },
      _meta: {
        ui: {
          resourceUri: 'ui://test/secret',
          visibility: ['app'],
        },
      },
    }
    const regularUiTool: Tool = {
      name: 'chart',
      inputSchema: { type: 'object' },
      _meta: {
        ui: {
          resourceUri: 'ui://test/chart',
        },
      },
    }

    manager.syncServerTools('test-srv', {} as any, [appOnlyTool, regularUiTool], {
      transport: 'stdio',
      command: 'srv',
      allowAppToolCalls: true,
    })

    let snapshot = manager.getUiToolsSnapshot()
    expect(snapshot).toHaveLength(2)
    expect(snapshot.map(t => t.rawName)).toEqual(expect.arrayContaining(['app_secret_button', 'chart']))

    // 1. Re-sync without app_secret_button
    manager.syncServerTools('test-srv', {} as any, [regularUiTool], {
      transport: 'stdio',
      command: 'srv',
      allowAppToolCalls: true,
    })
    snapshot = manager.getUiToolsSnapshot()
    expect(snapshot).toHaveLength(1)
    expect(snapshot[0].rawName).toBe('chart')

    // 2. Re-add app_secret_button and evictServer
    manager.syncServerTools('test-srv', {} as any, [appOnlyTool], {
      transport: 'stdio',
      command: 'srv',
      allowAppToolCalls: true,
    })
    expect(manager.getUiToolsSnapshot()).toHaveLength(1)
    expect(manager.getUiToolsSnapshot()[0].rawName).toBe('app_secret_button')

    manager.evictServer('test-srv')
    expect(manager.getUiToolsSnapshot()).toHaveLength(0)
  })

  it('skips a bad tool mid-list without failing remaining tools', () => {
    const registered: string[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def.name)
        return vi.fn()
      }),
    }
    const manager = new ServerToolManager(mockToolsService, new AppSessionStore())

    const tools: Tool[] = [
      { name: 'tool_one', inputSchema: { type: 'object' } },
      {
        name: 'bad_tool',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'https://invalid-non-ui-scheme.com' } },
      },
      { name: 'tool_three', inputSchema: { type: 'object' } },
    ]

    manager.syncServerTools('test-srv', {} as any, tools)
    expect(registered).toContain('mcp__test-srv__tool_one')
    expect(registered).not.toContain('mcp__test-srv__bad_tool')
    expect(registered).toContain('mcp__test-srv__tool_three')
  })

  it('re-registers tools whose definition changed and retains unchanged ones', () => {
    const disposed: string[] = []
    const registered: string[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def.name)
        return () => disposed.push(def.name)
      }),
    }
    const manager = new ServerToolManager(mockToolsService, new AppSessionStore())

    const initialTools: Tool[] = [
      { name: 'stable_tool', description: 'v1', inputSchema: { type: 'object' } },
      { name: 'changing_tool', description: 'v1', inputSchema: { type: 'object' } },
    ]

    manager.syncServerTools('test-srv', {} as any, initialTools)
    expect(registered).toHaveLength(2)

    const updatedTools: Tool[] = [
      { name: 'stable_tool', description: 'v1', inputSchema: { type: 'object' } },
      { name: 'changing_tool', description: 'v2 modified', inputSchema: { type: 'object' } },
    ]

    manager.syncServerTools('test-srv', {} as any, updatedTools)
    expect(disposed).toContain('mcp__test-srv__changing_tool')
    expect(disposed).not.toContain('mcp__test-srv__stable_tool')
  })

  it('detects duplicate public names and generates unique names with hash suffix', () => {
    const registered: string[] = []
    const mockToolsService = {
      register: vi.fn((def: any) => {
        registered.push(def.name)
        return vi.fn()
      }),
    }
    const manager = new ServerToolManager(mockToolsService, new AppSessionStore())

    const tools: Tool[] = [
      { name: 'duplicate_tool', inputSchema: { type: 'object' } },
      { name: 'duplicate_tool', inputSchema: { type: 'object' } },
    ]
    manager.syncServerTools('srv', {} as any, tools)

    expect(registered).toHaveLength(2)
    expect(registered[0]).not.toEqual(registered[1])
  })

  it('counts app-only tools in toolCount alongside model-visible ones, and resets counts to 0 after disposal', () => {
    const mockToolsService = { register: vi.fn(() => vi.fn()) }
    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)

    const tools: Tool[] = [
      { name: 'model_tool', inputSchema: { type: 'object' } },
      {
        name: 'app_only_one',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://test/one', visibility: ['app'] } },
      },
      {
        name: 'app_only_two',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://test/two', visibility: ['app'] } },
      },
    ]

    manager.syncServerTools('test-srv', {} as any, tools, {
      transport: 'stdio',
      command: 'srv',
      allowAppToolCalls: true,
    })

    expect(manager.getToolCounts('test-srv')).toEqual({ toolCount: 3, uiToolCount: 2 })

    manager.evictServer('test-srv')
    expect(manager.getToolCounts('test-srv')).toEqual({ toolCount: 0, uiToolCount: 0 })
  })

  it('builds per-tool summaries with correct visibility/hasUi, excludes description/inputSchema, and clears on eviction', () => {
    const mockToolsService = { register: vi.fn(() => vi.fn()) }
    const sessionStore = new AppSessionStore()
    const manager = new ServerToolManager(mockToolsService, sessionStore)

    const tools: Tool[] = [
      {
        // model-only, no UI
        name: 'model_only_tool',
        description: 'secret description',
        inputSchema: { type: 'object', properties: { secret: {} } },
        _meta: { ui: { visibility: ['model'] } },
      },
      {
        // app-only, with UI
        name: 'app_only_tool',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://test/app-only', visibility: ['app'] } },
      },
      {
        // both, with UI
        name: 'both_tool',
        inputSchema: { type: 'object' },
        _meta: { ui: { resourceUri: 'ui://test/both' } },
      },
      {
        // both, no UI (default visibility, no resourceUri)
        name: 'plain_tool',
        inputSchema: { type: 'object' },
      },
    ]

    manager.syncServerTools('test-srv', {} as any, tools, {
      transport: 'stdio',
      command: 'srv',
      allowAppToolCalls: true,
    })

    const summaries = manager.getToolSummaries('test-srv')
    expect(summaries).toHaveLength(4)

    const byRawName = new Map(summaries.map(s => [s.rawName, s]))
    expect(byRawName.get('model_only_tool')).toEqual({
      rawName: 'model_only_tool',
      publicName: 'mcp__test-srv__model_only_tool',
      visibility: 'model',
      hasUi: false,
    })
    expect(byRawName.get('app_only_tool')).toEqual({
      rawName: 'app_only_tool',
      publicName: 'mcp__test-srv__app_only_tool',
      visibility: 'app',
      hasUi: true,
    })
    expect(byRawName.get('both_tool')).toEqual({
      rawName: 'both_tool',
      publicName: 'mcp__test-srv__both_tool',
      visibility: 'both',
      hasUi: true,
    })
    expect(byRawName.get('plain_tool')).toEqual({
      rawName: 'plain_tool',
      publicName: 'mcp__test-srv__plain_tool',
      visibility: 'both',
      hasUi: false,
    })

    for (const summary of summaries) {
      expect(summary).not.toHaveProperty('description')
      expect(summary).not.toHaveProperty('inputSchema')
    }

    manager.evictServer('test-srv')
    expect(manager.getToolSummaries('test-srv')).toEqual([])
  })

  it('returns [] from getToolSummaries for a server that has never synced', () => {
    const manager = new ServerToolManager({ register: vi.fn(() => vi.fn()) }, new AppSessionStore())
    expect(manager.getToolSummaries('never-synced')).toEqual([])
  })

  it('drops out-of-order tool refresh responses so the newest list wins', async () => {
    const syncSpy = vi.fn()
    const mockToolManager = {
      syncServerTools: syncSpy,
      getUiToolsSnapshot: () => [],
      evictServer: vi.fn(),
    } as any

    const pool = new ServerPool({} as any, { servers: {} }, mockToolManager)

    let resolveFirst!: (value: any) => void
    const firstCallPromise = new Promise(resolve => { resolveFirst = resolve })

    const mockClient = {
      listTools: vi.fn()
        .mockImplementationOnce(() => firstCallPromise)
        .mockImplementationOnce(async () => ({ tools: [{ name: 'v2_tool', inputSchema: {} }] })),
      setNotificationHandler: vi.fn(),
    } as any
    ;(pool as any).servers.set('srv', { client: mockClient, disposeTransport: vi.fn() })

    const p1 = (pool as any).refreshTools('srv', mockClient)
    const p2 = (pool as any).refreshTools('srv', mockClient)

    await p2
    expect(syncSpy).toHaveBeenCalledTimes(1)
    expect(syncSpy).toHaveBeenLastCalledWith('srv', mockClient, [{ name: 'v2_tool', inputSchema: {} }], undefined)

    resolveFirst({ tools: [{ name: 'v1_tool', inputSchema: {} }] })
    await p1

    expect(syncSpy).toHaveBeenCalledTimes(1)
  })
})

describe('task-aware execution (adversarial audit)', () => {
  interface Executable {
    name: string
    execute: (args: unknown, exec?: { signal?: AbortSignal }) => Promise<unknown>
  }

  function makeTask(id: string, status: 'working' | 'completed' | 'cancelled' = 'working', statusMessage?: string) {
    return {
      taskId: id,
      status,
      ttl: 60_000,
      createdAt: new Date(0).toISOString(),
      lastUpdatedAt: new Date(0).toISOString(),
      statusMessage,
    }
  }

  async function* yieldMessages(...messages: unknown[]) {
    for (const message of messages) yield message
  }

  async function* throwInside() {
    throw new Error('unreachable: replaced by the test')
  }

  function makeHarness(options: {
    tools: Tool[]
    client: Record<string, unknown>
    serverConfig?: Record<string, unknown>
    taskStore?: TaskStore
    broker?: ElicitationBroker
    defaultTimeoutMs?: number
  }) {
    const registered: Executable[] = []
    const manager = new ServerToolManager(
      { register: (def: unknown) => { registered.push(def as Executable); return () => void 0 } },
      new AppSessionStore(),
      () => void 0,
      options.defaultTimeoutMs,
      options.broker,
      options.taskStore,
    )
    const client = options.client as unknown as Parameters<ServerToolManager['syncServerTools']>[1]
    manager.syncServerTools('srv', client, options.tools, {
      transport: 'stdio',
      command: 'srv',
      ...options.serverConfig,
    } as never)
    return { manager, client, registered }
  }

  it('includes taskSupport in the tool fingerprint so a mode change re-registers', async () => {
    const definer = (taskSupport: 'required' | 'optional' | 'forbidden') => ({
      name: 'slow',
      inputSchema: { type: 'object' as const },
      execution: { taskSupport },
    })

    const first = computeToolFingerprint(definer('required'))
    expect(first).not.toBe(computeToolFingerprint(definer('optional')))
    expect(first).not.toBe(computeToolFingerprint(definer('forbidden')))

    const dispose = vi.fn()
    const registered: unknown[] = []
    const manager = new ServerToolManager({
      register: (def: unknown) => {
        registered.push(def)
        return dispose
      },
    }, new AppSessionStore())
    const client = { callTool: vi.fn() } as unknown as Parameters<ServerToolManager['syncServerTools']>[1]

    manager.syncServerTools('srv', client, [definer('forbidden')] as Tool[], { transport: 'stdio', command: 'srv' } as never)
    manager.syncServerTools('srv', client, [definer('required')] as Tool[], { transport: 'stdio', command: 'srv' } as never)

    expect(registered).toHaveLength(2)
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('raises the call timeout for a task-enabled server', async () => {
    const callToolStream = vi.fn(() => yieldMessages(
      { type: 'taskCreated', task: makeTask('t1') },
      { type: 'result', result: { content: [{ type: 'text', text: 'ok' }] } },
    ))
    const { registered } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'required' } } as Tool],
      client: { experimental: { tasks: { callToolStream } }, callTool: vi.fn() },
      serverConfig: { enableTasks: true, toolCallTimeoutMs: 5000, elicitation: 'deny' },
    })

    await registered[0].execute({})
    expect((callToolStream.mock.calls[0] as unknown as [unknown, unknown, Record<string, unknown>])[2])
      .toEqual(expect.objectContaining({ timeout: 300_000 }))
  })

  it('surfaces -32042 from the task path and retries once', async () => {
    const broker = new ElicitationBroker({ policyFor: () => 'all', timeoutMs: 5000 })
    const authError = new UrlElicitationRequiredError([
      { mode: 'url', message: 'authorize', elicitationId: 'e1', url: 'https://example.com/auth' },
    ])
    const callToolStream = vi.fn()
      .mockImplementationOnce(() => (async function* () { throw authError })())
      .mockImplementationOnce(() => yieldMessages(
        { type: 'taskCreated', task: makeTask('t1') },
        { type: 'result', result: { content: [{ type: 'text', text: 'done' }] } },
      ))
    const taskStore = new TaskStore()

    const { registered } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'required' } } as Tool],
      client: { experimental: { tasks: { callToolStream } }, callTool: vi.fn() },
      serverConfig: { enableTasks: true },
      taskStore,
      broker,
    })

    const running = registered[0].execute({}) as Promise<{ content: { text: string }[] }>
    await vi.waitFor(() => expect(broker.list()).toHaveLength(1))
    expect(broker.list()[0].outOfBand).toBe(true)

    broker.respond(broker.list()[0].requestId, 'accept')

    await expect(running).resolves.toEqual({ content: [{ type: 'text', text: 'done' }] })
    expect(callToolStream).toHaveBeenCalledTimes(2)
    // The retry's task is cleaned up like any other.
    expect(taskStore.list()).toEqual([])
  })

  it('finishes every task id the server reported, including ones only seen in taskStatus', async () => {
    const taskStore = new TaskStore()
    const finish = vi.spyOn(taskStore, 'finish')
    let release!: () => void
    const gate = new Promise<void>(resolve => { release = resolve })
    const callToolStream = vi.fn(() => (async function* () {
      yield { type: 'taskCreated', task: makeTask('t1') }
      // A later status for a *different* id must not lose the original one.
      yield { type: 'taskStatus', task: makeTask('t2') }
      await gate
      yield { type: 'result', result: { content: [{ type: 'text', text: 'ok' }] } }
    })())

    const { registered } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'optional' } } as Tool],
      client: { experimental: { tasks: { callToolStream } }, callTool: vi.fn() },
      serverConfig: { enableTasks: true },
      taskStore,
    })

    const running = registered[0].execute({})
    await vi.waitFor(() => expect(taskStore.list()).toHaveLength(1))
    release()
    await running

    expect(finish.mock.calls.map(call => call[1]).sort()).toEqual(['t1', 't2'])
    expect(taskStore.list()).toEqual([])
  })

  it('cancels the live task when the call is aborted', async () => {
    const cancelTask = vi.fn(async () => ({ }))
    const callToolStream = vi.fn((_params: unknown, _schema: unknown, options: { signal?: AbortSignal }) =>
      (async function* () {
        yield { type: 'taskCreated', task: makeTask('t1') }
        await new Promise((_resolve, reject) => {
          options.signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true })
        })
      })())

    const taskStore = new TaskStore()
    const { registered } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'optional' } } as Tool],
      client: { experimental: { tasks: { callToolStream, cancelTask } }, callTool: vi.fn() },
      serverConfig: { enableTasks: true },
      taskStore,
    })

    const controller = new AbortController()
    const running = registered[0].execute({}, { signal: controller.signal })
    // Wait until the task has actually been created before aborting.
    await vi.waitFor(() => expect(taskStore.list()).toHaveLength(1))
    controller.abort()

    await expect(running).rejects.toThrow()
    expect(cancelTask).toHaveBeenCalledWith('t1', expect.anything())
  })

  it('routes a reverse tool call through the task path too', async () => {
    const callToolStream = vi.fn(() => yieldMessages(
      { type: 'taskCreated', task: makeTask('t1') },
      { type: 'result', result: { content: [{ type: 'text', text: 'via-task' }] } },
    ))
    const callTool = vi.fn()
    const { manager, client } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'required' } } as Tool],
      client: { experimental: { tasks: { callToolStream } }, callTool },
      serverConfig: { enableTasks: true },
    })

    await manager.invokeTool({
      serverName: 'srv',
      client,
      rawToolName: 'slow',
      args: {},
      enableTasks: true,
      timeout: 30_000,
    })

    expect(callToolStream).toHaveBeenCalledTimes(1)
    expect(callTool).not.toHaveBeenCalled()
  })

  it('uses toolCallTimeoutMs (not human interaction timeout) at both cancelTask call sites', async () => {
    const cancelTask = vi.fn(async () => ({}))
    let releaseSecond!: () => void
    const secondGate = new Promise<void>(resolve => { releaseSecond = resolve })
    let attempt = 0
    const callToolStream = vi.fn((_params: unknown, _schema: unknown, options: { signal?: AbortSignal }) => {
      attempt++
      if (attempt === 1) {
        return (async function* () {
          yield { type: 'taskCreated', task: makeTask('t-abort') }
          await new Promise((_resolve, reject) => {
            options.signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true })
          })
        })()
      }
      return (async function* () {
        yield { type: 'taskCreated', task: makeTask('t-manual') }
        await secondGate
        yield { type: 'result', result: { content: [{ type: 'text', text: 'ok' }] } }
      })()
    })

    const taskStore = new TaskStore()
    const { registered } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'required' } } as Tool],
      client: { experimental: { tasks: { callToolStream, cancelTask } }, callTool: vi.fn() },
      serverConfig: { enableTasks: true, toolCallTimeoutMs: 5000 },
      taskStore,
    })

    // 1. Abort-driven cancellation uses toolCallTimeoutMs (5000), while callToolStream gets 300_000.
    const controller = new AbortController()
    const abortedCall = registered[0].execute({}, { signal: controller.signal })
    await vi.waitFor(() => expect(taskStore.list()).toHaveLength(1))
    expect((callToolStream.mock.calls[0] as unknown as [unknown, unknown, Record<string, unknown>])[2])
      .toEqual(expect.objectContaining({ timeout: 300_000 }))
    controller.abort()
    await expect(abortedCall).rejects.toThrow()
    expect(cancelTask).toHaveBeenCalledWith('t-abort', { timeout: 5000 })

    // 2. Manual TaskStore.cancel() callback also uses toolCallTimeoutMs (5000).
    const manualCall = registered[0].execute({})
    await vi.waitFor(() => expect(taskStore.list()).toHaveLength(1))
    await taskStore.cancel('srv', 't-manual')
    expect(cancelTask).toHaveBeenCalledWith('t-manual', { timeout: 5000 })

    releaseSecond()
    await manualCall
  })

  it('finishes the task row and removes it from abort cancellation before waiting on -32042 URL elicitation', async () => {
    const broker = new ElicitationBroker({ policyFor: () => 'all', timeoutMs: 5000 })
    const cancelTask = vi.fn(async () => ({}))
    const authError = new UrlElicitationRequiredError([
      { mode: 'url', message: 'authorize', elicitationId: 'e1', url: 'https://example.com/auth' },
    ])
    const callToolStream = vi.fn(() => (async function* () {
      yield { type: 'taskCreated', task: makeTask('t-before-url') }
      throw authError
    })())
    const taskStore = new TaskStore()

    const { registered } = makeHarness({
      tools: [{ name: 'slow', inputSchema: { type: 'object' }, execution: { taskSupport: 'required' } } as Tool],
      client: { experimental: { tasks: { callToolStream, cancelTask } }, callTool: vi.fn() },
      serverConfig: { enableTasks: true, toolCallTimeoutMs: 5000 },
      taskStore,
      broker,
    })

    const controller = new AbortController()
    const running = registered[0].execute({}, { signal: controller.signal })
    await vi.waitFor(() => expect(broker.list()).toHaveLength(1))

    // The failed attempt's task row must already be cleared while waiting on the human.
    expect(taskStore.list()).toEqual([])

    // Aborting during the URL wait must not cancel the already-settled task id.
    controller.abort()
    await expect(running).rejects.toBe(authError)
    expect(cancelTask).not.toHaveBeenCalled()
  })
})
