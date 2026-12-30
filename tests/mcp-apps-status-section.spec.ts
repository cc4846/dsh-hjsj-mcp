// @vitest-environment jsdom
import React from 'react'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { McpAppsStatusSection } from '../src/client/McpAppsStatusSection'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

function makeStatus(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    name: 'analytics',
    transport: 'stdio',
    connected: true,
    toolCount: 4,
    uiToolCount: 1,
    tools: [
      { rawName: 'model_tool', publicName: 'mcp__analytics__model_tool', visibility: 'model', hasUi: false },
      { rawName: 'app_secret_button', publicName: 'mcp__analytics__app_secret_button', visibility: 'app', hasUi: false },
      { rawName: 'render_chart', publicName: 'mcp__analytics__render_chart', visibility: 'both', hasUi: true },
      { rawName: 'query_db', publicName: 'mcp__analytics__query_db', visibility: 'both', hasUi: false },
    ],
    ...overrides,
  }
}

describe('McpAppsStatusSection', () => {
  let container: HTMLDivElement | undefined
  let root: Root | undefined

  afterEach(() => {
    if (root) act(() => root!.unmount())
    container?.remove()
    container = undefined
    root = undefined
    vi.restoreAllMocks()
  })

  async function renderSection(call: ReturnType<typeof vi.fn>) {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(McpAppsStatusSection, {
        connection: { rpc: { call } } as any,
      }))
      await Promise.resolve()
    })
  }

  function getRowButton(name: string) {
    return container!.querySelector(`[data-mcp-apps-status-row="${name}"] button`) as HTMLButtonElement
  }

  it('is collapsed by default and does not render tool names', async () => {
    const call = vi.fn(async () => ({ ok: true as const, value: [makeStatus()] }))
    await renderSection(call)

    expect(container!.textContent).toContain('analytics')
    expect(container!.textContent).not.toContain('render_chart')
    const detail = container!.querySelector('[data-mcp-apps-status-detail="analytics"]')
    expect(detail).toBeNull()
  })

  it('shows displayName while keeping the internal server ID for selection and actions', async () => {
    const call = vi.fn(async () => ({
      ok: true as const,
      value: [makeStatus({ displayName: '数据分析' })],
    }))
    await renderSection(call)

    const row = container!.querySelector('[data-mcp-apps-status-row="analytics"]')!
    expect(row.textContent).toContain('数据分析')
    expect(row.textContent).not.toContain('analytics')
    const rowButton = getRowButton('analytics')
    await act(async () => {
      rowButton.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container!.querySelector('[data-mcp-apps-status-detail="analytics"]')).not.toBeNull()
  })

  it('expanding a row reveals tool names grouped by visibility', async () => {
    const call = vi.fn(async () => ({ ok: true as const, value: [makeStatus()] }))
    await renderSection(call)

    const row = getRowButton('analytics')
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const detail = container!.querySelector('[data-mcp-apps-status-detail="analytics"]')
    expect(detail).not.toBeNull()
    expect(detail!.textContent).toContain('Model')
    expect(detail!.textContent).toContain('App-only')
    expect(detail!.textContent).toContain('Both')
    expect(detail!.textContent).toContain('model_tool')
    expect(detail!.textContent).toContain('app_secret_button')
    expect(detail!.textContent).toContain('render_chart')
    expect(detail!.textContent).toContain('query_db')
    // hasUi indicator
    expect(detail!.textContent).toContain('(UI)')
  })

  it('filter input narrows the visible tool names case-insensitively', async () => {
    const call = vi.fn(async () => ({ ok: true as const, value: [makeStatus()] }))
    await renderSection(call)

    const row = getRowButton('analytics')
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const input = container!.querySelector('[data-mcp-apps-status-detail="analytics"] input') as HTMLInputElement
    expect(input).not.toBeNull()

    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      setValue.call(input, 'CHART')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const detail = container!.querySelector('[data-mcp-apps-status-detail="analytics"]')!
    expect(detail.textContent).toContain('render_chart')
    expect(detail.textContent).not.toContain('query_db')
    expect(detail.textContent).not.toContain('model_tool')
    expect(detail.textContent).not.toContain('app_secret_button')
  })

  it('ignores malformed tool entries without dropping the whole server', async () => {
    const call = vi.fn(async () => ({
      ok: true as const,
      value: [makeStatus({
        tools: [
          { rawName: 'good_tool', publicName: 'mcp__analytics__good_tool', visibility: 'both', hasUi: false },
          { rawName: 'bad_tool', publicName: 'mcp__analytics__bad_tool', visibility: 'not-a-visibility', hasUi: false },
          { rawName: 42, publicName: 'mcp__analytics__oops', visibility: 'model', hasUi: false },
        ],
      })],
    }))
    await renderSection(call)

    const row = getRowButton('analytics')
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const detail = container!.querySelector('[data-mcp-apps-status-detail="analytics"]')!
    expect(detail.textContent).toContain('good_tool')
    expect(detail.textContent).not.toContain('bad_tool')
  })

  it('is a real button and toggles expansion via keyboard (Enter and Space)', async () => {
    const call = vi.fn(async () => ({ ok: true as const, value: [makeStatus()] }))
    await renderSection(call)

    const row = getRowButton('analytics')
    expect(row.tagName).toBe('BUTTON')
    expect(row.getAttribute('aria-expanded')).toBe('false')

    await act(async () => {
      row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    })
    expect(row.getAttribute('aria-expanded')).toBe('true')
    expect(container!.querySelector('[data-mcp-apps-status-detail="analytics"]')).not.toBeNull()

    await act(async () => {
      row.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }))
    })
    expect(row.getAttribute('aria-expanded')).toBe('false')
    expect(container!.querySelector('[data-mcp-apps-status-detail="analytics"]')).toBeNull()
  })

  it('shows a readable connection state, not just a color', async () => {
    const call = vi.fn(async () => ({
      ok: true as const,
      value: [makeStatus({ name: 'connected-server', connected: true }), makeStatus({ name: 'down-server', connected: false })],
    }))
    await renderSection(call)

    const connectedRow = container!.querySelector('[data-mcp-apps-status-row="connected-server"]')!
    const downRow = container!.querySelector('[data-mcp-apps-status-row="down-server"]')!
    expect(connectedRow.textContent).toContain('Connected')
    expect(downRow.textContent).toContain('Disconnected')
  })

  it('group headers include a tool count', async () => {
    const call = vi.fn(async () => ({ ok: true as const, value: [makeStatus()] }))
    await renderSection(call)

    const row = getRowButton('analytics')
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const detail = container!.querySelector('[data-mcp-apps-status-detail="analytics"]')!
    expect(detail.textContent).toContain('Model (1)')
    expect(detail.textContent).toContain('App-only (1)')
    expect(detail.textContent).toContain('Both (2)')
  })

  it('highlights the matched substring in filtered tool names', async () => {
    const call = vi.fn(async () => ({ ok: true as const, value: [makeStatus()] }))
    await renderSection(call)

    const row = getRowButton('analytics')
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const input = container!.querySelector('[data-mcp-apps-status-detail="analytics"] input') as HTMLInputElement
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    await act(async () => {
      setValue.call(input, 'chart')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const detail = container!.querySelector('[data-mcp-apps-status-detail="analytics"]')!
    // Still shows the right filtered set.
    expect(detail.textContent).toContain('render_chart')
    expect(detail.textContent).not.toContain('query_db')
    // The matched substring is wrapped for emphasis.
    const mark = detail.querySelector('mark')
    expect(mark).not.toBeNull()
    expect(mark!.textContent!.toLowerCase()).toBe('chart')
  })

  it('renders a Disconnect button for authenticated OAuth servers and dispatches disconnect RPC on click', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true as const,
          value: [makeStatus({ name: 'powerhive', oauth: { state: 'authenticated' } })],
        }
      }
      if (endpoint === 'mcp-apps/oauth/disconnect') {
        return { ok: true as const, value: { disconnected: true } }
      }
      return { ok: true as const, value: [] }
    })
    await renderSection(call)

    const disconnectBtn = container!.querySelector('[title="Disconnect powerhive"]') as HTMLSpanElement
    expect(disconnectBtn).not.toBeNull()
    expect(disconnectBtn.textContent).toBe('Disconnect')

    await act(async () => {
      disconnectBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/oauth/disconnect', { server: 'powerhive' })
    // Ensure clicking Disconnect did NOT expand the row accordion
    expect(container!.querySelector('[data-mcp-apps-status-detail="powerhive"]')).toBeNull()
  })

  it('renders a Retry button for disconnected servers and dispatches retry RPC on click', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true as const,
          value: [makeStatus({ name: 'powerhive', connected: false, oauth: { state: 'authenticated' }, lastError: 'fetch failed' })],
        }
      }
      if (endpoint === 'mcp-apps/servers/retry') {
        return { ok: true as const, value: { retried: true } }
      }
      return { ok: true as const, value: [] }
    })
    await renderSection(call)

    const retryBtn = container!.querySelector('[title="Retry connecting to powerhive"]') as HTMLSpanElement
    expect(retryBtn).not.toBeNull()
    expect(retryBtn.textContent).toBe('Retry')

    await act(async () => {
      retryBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/servers/retry', { server: 'powerhive' })
    expect(container!.querySelector('[data-mcp-apps-status-detail="powerhive"]')).toBeNull()
  })

  it('shows a client_credentials badge instead of a Connect Account button', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true as const,
          value: [makeStatus({ name: 'm2m', oauth: { state: 'unauthenticated', grantType: 'client_credentials' } })],
        }
      }
      return { ok: true as const, value: [] }
    })
    await renderSection(call)

    const row = container!.querySelector('[data-mcp-apps-status-row="m2m"]')!
    expect(row.textContent).toContain('client_credentials')
    expect(row.textContent).not.toContain('Connect Account')
  })

  it('offers Retry for a disconnected client_credentials server, which re-fetches its token', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true as const,
          value: [makeStatus({ name: 'm2m', connected: false, oauth: { state: 'unauthenticated', grantType: 'client_credentials' } })],
        }
      }
      return { ok: true as const, value: [] }
    })
    await renderSection(call)

    expect(container!.querySelector('[title="Retry connecting to m2m"]')).not.toBeNull()
  })

  it('shows an active-task count and cancels a task from the expanded row', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return { ok: true as const, value: [makeStatus({ name: 'analytics' })] }
      }
      if (endpoint === 'mcp-apps/tasks/list') {
        return {
          ok: true as const,
          value: [{
            taskId: 'task-1',
            serverName: 'analytics',
            toolName: 'mcp__analytics__slow_task',
            rawToolName: 'slow_task',
            status: 'working',
            statusMessage: 'processing',
            createdAt: 1,
            updatedAt: 2,
            cancellable: true,
          }],
        }
      }
      if (endpoint === 'mcp-apps/tasks/cancel') {
        return { ok: true as const, value: { cancelled: true } }
      }
      return { ok: true as const, value: [] }
    })
    await renderSection(call)

    expect(container!.querySelector('[data-mcp-apps-task-count="1"]')!.textContent).toContain('1 running')

    const row = getRowButton('analytics')
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const taskRow = container!.querySelector('[data-mcp-apps-task="task-1"]')!
    expect(taskRow.textContent).toContain('working')
    expect(taskRow.textContent).toContain('processing')

    const cancelBtn = taskRow.querySelector('[title="Cancel slow_task"]') as HTMLSpanElement
    expect(cancelBtn.textContent).toBe('Cancel')
    await act(async () => {
      cancelBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/tasks/cancel', { server: 'analytics', taskId: 'task-1' })
  })

  it('drops malformed task entries instead of failing the section', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return { ok: true as const, value: [makeStatus({ name: 'analytics' })] }
      }
      if (endpoint === 'mcp-apps/tasks/list') {
        return { ok: true as const, value: [{ taskId: 'x' }, { status: 'working' }] }
      }
      return { ok: true as const, value: [] }
    })
    await renderSection(call)

    expect(container!.textContent).toContain('analytics')
    expect(container!.querySelector('[data-mcp-apps-task-count]')).toBeNull()
  })
})

describe('McpAppsStatusSection refresh behavior (adversarial audit fix 12)', () => {
  let container: HTMLDivElement | undefined
  let root: Root | undefined

  afterEach(() => {
    if (root) act(() => root!.unmount())
    container?.remove()
    container = undefined
    root = undefined
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  async function render(call: ReturnType<typeof vi.fn>) {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(McpAppsStatusSection, { connection: { rpc: { call } } as any }))
      await Promise.resolve()
    })
  }

  function statusCalls(call: ReturnType<typeof vi.fn>) {
    return call.mock.calls.filter(([, endpoint]) => endpoint === 'mcp-apps/servers/status').length
  }

  it('re-reads status after a task cancel instead of waiting for the poll', async () => {
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true as const,
          value: [{
            name: 'analytics',
            transport: 'stdio',
            connected: true,
            toolCount: 0,
            uiToolCount: 0,
            tools: [],
          }],
        }
      }
      if (endpoint === 'mcp-apps/tasks/list') {
        return {
          ok: true as const,
          value: [{
            taskId: 'task-1',
            serverName: 'analytics',
            toolName: 'mcp__analytics__slow',
            rawToolName: 'slow',
            status: 'working',
            createdAt: 1,
            updatedAt: 2,
            cancellable: true,
          }],
        }
      }
      return { ok: true as const, value: { cancelled: true } }
    })
    await render(call)
    const before = statusCalls(call)

    const row = container!.querySelector('[data-mcp-apps-status-row="analytics"] button') as HTMLButtonElement
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    const cancel = container!.querySelector('[data-mcp-apps-task="task-1"] [role="button"]') as HTMLSpanElement
    await act(async () => {
      cancel.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await Promise.resolve()
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/tasks/cancel', { server: 'analytics', taskId: 'task-1' })
    expect(statusCalls(call)).toBeGreaterThan(before)
  })

  it('polls server and task state while mounted', async () => {
    vi.useFakeTimers()
    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/servers/status') return { ok: true as const, value: [] }
      return { ok: true as const, value: [] }
    })
    await render(call)
    const before = statusCalls(call)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })

    expect(statusCalls(call)).toBeGreaterThan(before)
  })

  it('ignores out-of-order slow poll responses (success and error)', async () => {
    const listeners = new Map<string, () => void>()
    let statusAttempt = 0
    let resolveSlow2!: (value: unknown) => void
    let resolveSlow4!: (value: unknown) => void
    let rejectSlow6!: (err: Error) => void

    const call = vi.fn(async (_path: string, endpoint: string) => {
      if (endpoint === 'mcp-apps/tasks/list') {
        return { ok: true as const, value: [] }
      }
      if (endpoint === 'mcp-apps/servers/status') {
        statusAttempt++
        const attempt = statusAttempt
        if (attempt === 1) return { ok: true as const, value: [makeStatus({ name: 'srv-initial' })] }
        if (attempt === 2) return new Promise(resolve => { resolveSlow2 = resolve })
        if (attempt === 3) return { ok: true as const, value: [makeStatus({ name: 'srv-fresh' })] }
        if (attempt === 4) return new Promise(resolve => { resolveSlow4 = resolve })
        if (attempt === 5) return { ok: true as const, value: [makeStatus({ name: 'srv-newer' })] }
        if (attempt === 6) return new Promise((_resolve, reject) => { rejectSlow6 = reject })
        return { ok: true as const, value: [makeStatus({ name: 'srv-newest' })] }
      }
      return { ok: true as const, value: null }
    })

    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(McpAppsStatusSection, {
        connection: { rpc: { call } } as any,
        on: (event: string, listener: () => void) => {
          listeners.set(event, listener)
          return () => { listeners.delete(event) }
        },
      }))
      await Promise.resolve()
    })
    expect(container!.textContent).toContain('srv-initial')

    // Start slow poll 2, then faster poll 3 which resolves first.
    await act(async () => {
      listeners.get('ui-tools/changed')?.()
      listeners.get('ui-tools/changed')?.()
      await Promise.resolve()
    })
    expect(container!.textContent).toContain('srv-fresh')

    // Late success from poll 2 must not overwrite poll 3.
    await act(async () => {
      resolveSlow2({ ok: true, value: [makeStatus({ name: 'srv-stale' })] })
      await Promise.resolve()
    })
    expect(container!.textContent).toContain('srv-fresh')
    expect(container!.textContent).not.toContain('srv-stale')

    // Late !res.ok error from poll 4 must not overwrite poll 5.
    await act(async () => {
      listeners.get('ui-tools/changed')?.()
      listeners.get('ui-tools/changed')?.()
      await Promise.resolve()
    })
    expect(container!.textContent).toContain('srv-newer')
    await act(async () => {
      resolveSlow4({ ok: false, error: { code: 'err', message: 'stale rpc failure', details: {} } })
      await Promise.resolve()
    })
    expect(container!.querySelector('[role="alert"]')).toBeNull()
    expect(container!.textContent).toContain('srv-newer')

    // Late rejected promise from poll 6 must not overwrite poll 7.
    await act(async () => {
      listeners.get('ui-tools/changed')?.()
      listeners.get('ui-tools/changed')?.()
      await Promise.resolve()
    })
    expect(container!.textContent).toContain('srv-newest')
    await act(async () => {
      rejectSlow6(new Error('stale network failure'))
      await Promise.resolve()
    })
    expect(container!.querySelector('[role="alert"]')).toBeNull()
    expect(container!.textContent).toContain('srv-newest')
  })

  it('disables both task rows independently during concurrent cancellations', async () => {
    let resolveCancel1!: (value: unknown) => void
    let resolveCancel2!: (value: unknown) => void
    const call = vi.fn(async (_path: string, endpoint: string, payload: any) => {
      if (endpoint === 'mcp-apps/servers/status') {
        return { ok: true as const, value: [makeStatus({ name: 'analytics' })] }
      }
      if (endpoint === 'mcp-apps/tasks/list') {
        return {
          ok: true as const,
          value: [
            { taskId: 'task-1', serverName: 'analytics', toolName: 'mcp__analytics__a', rawToolName: 'a', status: 'working', createdAt: 1, updatedAt: 1, cancellable: true },
            { taskId: 'task-2', serverName: 'analytics', toolName: 'mcp__analytics__b', rawToolName: 'b', status: 'working', createdAt: 2, updatedAt: 2, cancellable: true },
          ],
        }
      }
      if (endpoint === 'mcp-apps/tasks/cancel') {
        if (payload.taskId === 'task-1') return new Promise(resolve => { resolveCancel1 = resolve })
        return new Promise(resolve => { resolveCancel2 = resolve })
      }
      return { ok: true as const, value: null }
    })

    await render(call)
    const row = container!.querySelector('[data-mcp-apps-status-row="analytics"] button') as HTMLButtonElement
    await act(async () => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    const btn1 = () => container!.querySelector('[data-mcp-apps-task="task-1"] [role="button"]') as HTMLSpanElement
    const btn2 = () => container!.querySelector('[data-mcp-apps-task="task-2"] [role="button"]') as HTMLSpanElement

    await act(async () => {
      btn1().dispatchEvent(new MouseEvent('click', { bubbles: true }))
      btn2().dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(btn1().textContent).toBe('Cancelling…')
    expect(btn1().getAttribute('aria-disabled')).toBe('true')
    expect(btn2().textContent).toBe('Cancelling…')
    expect(btn2().getAttribute('aria-disabled')).toBe('true')

    await act(async () => {
      resolveCancel1({ ok: true, value: { cancelled: true } })
      await Promise.resolve()
    })

    expect(btn1().textContent).toBe('Cancel')
    expect(btn1().getAttribute('aria-disabled')).toBe('false')
    expect(btn2().textContent).toBe('Cancelling…')
    expect(btn2().getAttribute('aria-disabled')).toBe('true')

    await act(async () => {
      resolveCancel2({ ok: true, value: { cancelled: true } })
      await Promise.resolve()
    })

    expect(btn2().textContent).toBe('Cancel')
    expect(btn2().getAttribute('aria-disabled')).toBe('false')
  })
})
