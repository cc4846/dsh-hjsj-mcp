import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { ServerPool } from '../src/transports/server-pool'
import { ServerToolManager } from '../src/tool-manager'
import { AppSessionStore } from '../src/session-store'
import { TaskStore } from '../src/task-store'
import type { ServerConfig } from '../src/config'

const fixturePath = fileURLToPath(new URL('./fixtures/task-server.mjs', import.meta.url))

;(globalThis as any).__PKG_VERSION__ = '0.0.0-test'

interface RegisteredTool {
  name: string
  execute: (args: unknown, exec?: { signal?: AbortSignal }) => Promise<unknown>
}

interface Harness {
  pool: ServerPool
  taskStore: TaskStore
  tools: Map<string, RegisteredTool>
}

function makeHarness(enableTasks: boolean): Harness {
  const tools = new Map<string, RegisteredTool>()
  const toolsService = {
    register: (definition: RegisteredTool) => {
      tools.set(definition.name, definition)
      return () => { tools.delete(definition.name) }
    },
  }
  const taskStore = new TaskStore()
  const manager = new ServerToolManager(
    toolsService,
    new AppSessionStore(),
    () => void 0,
    undefined,
    undefined,
    taskStore,
  )

  const config: ServerConfig = {
    transport: 'stdio',
    command: process.execPath,
    args: [fixturePath],
    enableTasks,
    toolCallTimeoutMs: 20_000,
  }

  const pool = new ServerPool({} as any, { servers: { fixture: config } }, manager)
  return { pool, taskStore, tools }
}

function textOf(result: unknown): string {
  const content = (result as { content?: { text?: string }[] } | undefined)?.content ?? []
  return content.map(item => item.text ?? '').join('\n')
}

async function waitFor(condition: () => boolean, timeoutMs = 15_000): Promise<void> {
  const start = Date.now()
  while (!condition()) {
    if (Date.now() - start > timeoutMs) throw new Error('waitFor timed out')
    await new Promise(resolve => setTimeout(resolve, 20))
  }
}

describe('MCP tasks against a real stdio server', () => {
  let harness: Harness | undefined

  afterEach(async () => {
    harness?.taskStore.dispose()
    await harness?.pool.stopAll()
    harness = undefined
  })

  it('tracks a required-task tool call and returns its result', async () => {
    harness = makeHarness(true)
    await harness.pool.startAll()

    const tool = harness.tools.get('mcp__fixture__slow_task')
    expect(tool).toBeDefined()

    const callPromise = tool!.execute({ label: 'alpha', delayMs: 300 }) as Promise<unknown>
    await waitFor(() => harness!.taskStore.list().length === 1)

    const [task] = harness.taskStore.list()
    expect(task.rawToolName).toBe('slow_task')
    expect(task.serverName).toBe('fixture')
    expect(task.status).toBe('working')
    expect(task.cancellable).toBe(true)
    expect(task.statusMessage).toBe('processing')

    expect(textOf(await callPromise)).toBe('done:alpha')
    // The task row disappears once the call settles.
    expect(harness.taskStore.list()).toEqual([])
  }, 20_000)

  it('cancels a running task through the store and surfaces the cancellation', async () => {
    harness = makeHarness(true)
    await harness.pool.startAll()

    const tool = harness.tools.get('mcp__fixture__slow_task')!
    const callPromise = tool.execute({ label: 'cancel-me', delayMs: 20_000 })
    const rejection = callPromise.then(() => 'resolved', err => err)

    await waitFor(() => harness!.taskStore.list().length === 1)
    const [task] = harness.taskStore.list()
    await harness.taskStore.cancel(task.serverName, task.taskId)

    const error = await rejection as Error
    expect(error).toBeInstanceOf(Error)
    expect(error.message).toMatch(/cancel/i)
    expect(harness.taskStore.list()).toEqual([])
  }, 20_000)

  it('uses tasks for an optional-task tool when enabled', async () => {
    harness = makeHarness(true)
    await harness.pool.startAll()

    const tool = harness.tools.get('mcp__fixture__optional_task')!
    const callPromise = tool.execute({ label: 'opt' }) as Promise<unknown>
    await waitFor(() => harness!.taskStore.list().length === 1)

    expect(textOf(await callPromise)).toBe('optional:opt')
  }, 20_000)

  it('fails a required-task tool with an actionable error when tasks are not enabled', async () => {
    harness = makeHarness(false)
    await harness.pool.startAll()

    const tool = harness.tools.get('mcp__fixture__slow_task')!
    await expect(tool.execute({ label: 'nope' })).rejects.toThrow(/enableTasks/)
    expect(harness.taskStore.list()).toEqual([])
  }, 20_000)

  it('still calls a plain tool without tasks when tasks are enabled', async () => {
    harness = makeHarness(true)
    await harness.pool.startAll()

    const tool = harness.tools.get('mcp__fixture__plain_tool')!
    expect(textOf(await tool.execute({}))).toBe('plain')
    expect(harness.taskStore.list()).toEqual([])
  }, 20_000)
})
