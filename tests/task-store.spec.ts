import { describe, expect, it, vi } from 'vitest'
import {
  MAX_TASK_STATUS_MESSAGE_LENGTH,
  TaskStore,
  sanitizeTaskStatusMessage,
} from '../src/task-store'

function makeStore(overrides: { onChanged?: () => void; maxActive?: number } = {}) {
  return new TaskStore({ onChanged: overrides.onChanged, maxActive: overrides.maxActive, now: () => 1000 })
}

describe('TaskStore', () => {
  it('registers, lists, updates and finishes a task', () => {
    const onChanged = vi.fn()
    const store = makeStore({ onChanged })
    const cancel = vi.fn(async () => void 0)

    expect(store.register({
      taskId: 'task-1',
      serverName: 'srv',
      toolName: 'mcp__srv__slow',
      rawToolName: 'slow',
      status: 'working',
      statusMessage: 'starting',
      createdAt: new Date(1000).toISOString(),
      cancel,
    })).toBe(true)

    expect(store.list()).toEqual([{
      taskId: 'task-1',
      serverName: 'srv',
      toolName: 'mcp__srv__slow',
      rawToolName: 'slow',
      status: 'working',
      statusMessage: 'starting',
      createdAt: 1000,
      updatedAt: 1000,
      cancellable: true,
    }])

    store.update('srv', 'task-1', 'working', 'halfway')
    expect(store.list()[0].statusMessage).toBe('halfway')

    store.finish('srv', 'task-1')
    expect(store.list()).toEqual([])
    expect(onChanged).toHaveBeenCalled()
  })

  it('ignores updates and finishes for unknown tasks', () => {
    const store = makeStore()
    store.update('srv', 'nope', 'completed')
    store.finish('srv', 'nope')
    expect(store.list()).toEqual([])
  })

  it('marks terminal statuses as not cancellable', () => {
    const store = makeStore()
    store.register({ taskId: 't', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })
    store.update('srv', 't', 'completed', 'done')
    expect(store.list()[0].cancellable).toBe(false)
    store.update('srv', 't', 'cancelled')
    expect(store.list()[0].cancellable).toBe(false)
  })

  it('keeps tasks from different servers apart', () => {
    const store = makeStore()
    store.register({ taskId: 'same', serverName: 'a', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })
    store.register({ taskId: 'same', serverName: 'b', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })
    expect(store.list().map(task => task.serverName).sort()).toEqual(['a', 'b'])

    store.finish('a', 'same')
    expect(store.list().map(task => task.serverName)).toEqual(['b'])
  })

  it('asks the server to cancel a running task and reflects it immediately', async () => {
    const store = makeStore()
    const cancel = vi.fn(async () => void 0)
    store.register({ taskId: 't', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel })

    await store.cancel('srv', 't')

    expect(cancel).toHaveBeenCalledTimes(1)
    expect(store.list()[0].status).toBe('cancelled')
    expect(store.list()[0].cancellable).toBe(false)
    await expect(store.cancel('srv', 't')).rejects.toThrow(/already being cancelled or has finished/)
  })

  it('does not report cancelled until the server accepted it, and restores state when it fails', async () => {
    const store = makeStore()
    let fail = true
    const cancel = vi.fn(async () => {
      if (fail) throw new Error('server refused')
    })
    store.register({ taskId: 't', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel })

    await expect(store.cancel('srv', 't')).rejects.toThrow('server refused')
    // Nothing was claimed: still working, still cancellable.
    expect(store.list()[0].status).toBe('working')
    expect(store.list()[0].cancellable).toBe(true)

    fail = false
    await store.cancel('srv', 't')
    expect(store.list()[0].status).toBe('cancelled')
    expect(store.list()[0].cancellable).toBe(false)
  })

  it('rejects a concurrent second cancel while the first is in flight', async () => {
    const store = makeStore()
    let release!: () => void
    const cancel = vi.fn(() => new Promise<void>(resolve => { release = resolve }))
    store.register({ taskId: 't', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel })

    const first = store.cancel('srv', 't')
    await expect(store.cancel('srv', 't')).rejects.toThrow(/already being cancelled or has finished/)

    release()
    await first
    expect(cancel).toHaveBeenCalledTimes(1)
    expect(store.list()[0].status).toBe('cancelled')
  })

  it('keeps cancellable false when update arrives while cancel is in flight', async () => {
    const store = makeStore()
    let release!: () => void
    const cancel = vi.fn(() => new Promise<void>(resolve => { release = resolve }))
    store.register({ taskId: 't', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel })

    const pendingCancel = store.cancel('srv', 't')
    store.update('srv', 't', 'working', 'still running')

    expect(store.list()[0].cancellable).toBe(false)
    expect(store.list()[0].statusMessage).toBe('still running')

    release()
    await pendingCancel
  })

  it('does not resurrect status or cancellable when cancel rejects after finish or terminal update', async () => {
    const onChanged = vi.fn()
    const store = makeStore({ onChanged })

    let rejectFinished!: (err: Error) => void
    store.register({
      taskId: 't-finished',
      serverName: 'srv',
      toolName: 'p',
      rawToolName: 'r',
      status: 'working',
      cancel: () => new Promise<void>((_resolve, reject) => { rejectFinished = reject }),
    })
    const finishedCancel = store.cancel('srv', 't-finished')
    store.finish('srv', 't-finished')
    onChanged.mockClear()

    rejectFinished(new Error('gone'))
    await expect(finishedCancel).rejects.toThrow('gone')
    expect(store.list()).toEqual([])
    expect(onChanged).not.toHaveBeenCalled()

    let rejectTerminal!: (err: Error) => void
    store.register({
      taskId: 't-terminal',
      serverName: 'srv',
      toolName: 'p',
      rawToolName: 'r',
      status: 'working',
      cancel: () => new Promise<void>((_resolve, reject) => { rejectTerminal = reject }),
    })
    const terminalCancel = store.cancel('srv', 't-terminal')
    store.update('srv', 't-terminal', 'completed', 'done')

    rejectTerminal(new Error('already completed'))
    await expect(terminalCancel).rejects.toThrow('already completed')
    expect(store.list()[0].status).toBe('completed')
    expect(store.list()[0].cancellable).toBe(false)
  })

  it('strips bidi overrides and C1 controls from status text', () => {
    const store = makeStore()
    store.register({
      taskId: 't',
      serverName: 'srv',
      toolName: 'p',
      rawToolName: 'r',
      status: 'working',
      statusMessage: 'ok\u202Eevil\u2066\u0085',
      cancel: async () => void 0,
    })
    expect(store.list()[0].statusMessage).toBe('okevil')
  })

  it('rejects cancelling an unknown task', async () => {
    const store = makeStore()
    await expect(store.cancel('srv', 'missing')).rejects.toThrow(/Unknown or already-finished/)
  })

  it('drops every task for a disconnected server', () => {
    const store = makeStore()
    store.register({ taskId: 'a', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })
    store.register({ taskId: 'b', serverName: 'other', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })

    store.removeServer('srv')
    expect(store.list().map(task => task.serverName)).toEqual(['other'])
  })

  it('caps the number of tracked tasks without dropping the tool call', () => {
    const store = makeStore({ maxActive: 1 })
    const register = () => store.register({ taskId: `t${Math.random()}`, serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })
    expect(register()).toBe(true)
    expect(register()).toBe(false)
    expect(store.list()).toHaveLength(1)
  })

  it('sanitizes and truncates server-authored status text', () => {
    expect(sanitizeTaskStatusMessage(undefined)).toBeUndefined()
    expect(sanitizeTaskStatusMessage('\u001b[31mred\u001b[0m')).toBe('[31mred[0m')
    expect(sanitizeTaskStatusMessage('x'.repeat(MAX_TASK_STATUS_MESSAGE_LENGTH + 50))!.length)
      .toBeLessThanOrEqual(MAX_TASK_STATUS_MESSAGE_LENGTH + 1)

    const store = makeStore()
    store.register({
      taskId: 't',
      serverName: 'srv',
      toolName: 'p',
      rawToolName: 'r',
      status: 'working',
      statusMessage: 'a'.repeat(MAX_TASK_STATUS_MESSAGE_LENGTH + 100),
      cancel: async () => void 0,
    })
    expect(store.list()[0].statusMessage!.length).toBeLessThanOrEqual(MAX_TASK_STATUS_MESSAGE_LENGTH + 1)
  })

  it('dispose clears every task', () => {
    const store = makeStore()
    store.register({ taskId: 't', serverName: 'srv', toolName: 'p', rawToolName: 'r', status: 'working', cancel: async () => void 0 })
    store.dispose()
    expect(store.list()).toEqual([])
  })
})
