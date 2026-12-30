// @vitest-environment jsdom
import React from 'react'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConnectorsPage } from '../src/client/ConnectorsPage'
import { parseMcpServersJson, toUpsertPayload } from '../src/client/json-import'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const sampleJson = JSON.stringify({
  mcpServers: {
    'hongjing-hcm': {
      type: 'streamableHttp',
      url: 'https://svn.hjsoft.com.cn:8088/mcp',
      timeout: 30000,
      headers: { 'X-MCP-APP-ID': 'ai' },
    },
  },
})

describe('parseMcpServersJson', () => {
  it('maps the mcp.json transport/type and timeout field names to the plugin config', () => {
    const result = parseMcpServersJson(sampleJson)
    expect(result).toEqual({
      ok: true,
      servers: [{
        name: 'hongjing-hcm',
        transport: 'streamable-http',
        url: 'https://svn.hjsoft.com.cn:8088/mcp',
        headers: { 'X-MCP-APP-ID': 'ai' },
        toolCallTimeoutMs: 30000,
        allowAppToolCalls: 'allow',
      }],
      issues: [],
    })
    if (result.ok) {
      expect(toUpsertPayload(result.servers[0]!)).toEqual({
        name: 'hongjing-hcm',
        displayName: '',
        transport: 'streamable-http',
        url: 'https://svn.hjsoft.com.cn:8088/mcp',
        headers: { 'X-MCP-APP-ID': 'ai' },
        toolCallTimeoutMs: 30000,
        allowAppToolCalls: 'allow',
      })
    }
  })

  it('supports sse, explicit transport, timeout aliases, plugin policies and oauth', () => {
    const result = parseMcpServersJson(JSON.stringify({
      mcpServers: {
        'sse-server': {
          transport: 'sse',
          url: 'http://localhost:8080/sse',
          toolCallTimeoutMs: 2500,
          allowAppToolCalls: 'allow',
          allowAppMessages: true,
          elicitation: 'deny',
          enableTasks: true,
          maxMessageBytes: 1024,
          oauth: true,
        },
        'oauth-static': {
          type: 'streamableHttp',
          url: 'https://mcp.example.com/mcp',
          oauth: { grantType: 'client_credentials', clientId: 'demo' },
        },
      },
    }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.issues).toEqual([])
    expect(result.servers).toHaveLength(2)
    expect(result.servers[0]).toMatchObject({
      name: 'sse-server',
      transport: 'sse',
      toolCallTimeoutMs: 2500,
      allowAppToolCalls: 'allow',
      allowAppMessages: true,
      elicitation: 'deny',
      enableTasks: true,
      maxMessageBytes: 1024,
      oauth: true,
    })
    expect(result.servers[1]!.oauth).toEqual({ grantType: 'client_credentials', clientId: 'demo' })
  })

  it('maps the inner name to a Chinese display name, ignores uuid, and keeps explicit policy values', () => {
    const result = parseMcpServersJson(JSON.stringify({
      mcpServers: {
        hjtest: {
          uuid: '550e8400-e29b-41d4-a716-446655440000',
          name: ' 宏景测试 ',
          type: 'streamableHttp',
          url: 'http://127.0.0.1:8083/mcp',
          allowAppToolCalls: 'deny',
          allowAppMessages: false,
          oauth: true,
        },
        cleared: {
          name: '   ',
          type: 'sse',
          url: 'https://mcp.example.com/sse',
          allowAppToolCalls: 'approve',
        },
      },
    }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.issues).toEqual([])
    expect(result.servers[0]).toEqual({
      name: 'hjtest',
      displayName: '宏景测试',
      transport: 'streamable-http',
      url: 'http://127.0.0.1:8083/mcp',
      allowAppToolCalls: 'deny',
      allowAppMessages: false,
      oauth: true,
    })
    expect(result.servers[0]).not.toHaveProperty('uuid')
    expect(toUpsertPayload(result.servers[0]!)).toEqual({
      name: 'hjtest',
      displayName: '宏景测试',
      transport: 'streamable-http',
      url: 'http://127.0.0.1:8083/mcp',
      allowAppToolCalls: 'deny',
      allowAppMessages: false,
      oauth: true,
    })
    expect(result.servers[1]).toMatchObject({ name: 'cleared', allowAppToolCalls: 'approve' })
    expect(toUpsertPayload(result.servers[1]!)).toMatchObject({ displayName: '', allowAppToolCalls: 'approve' })
  })

  it('rejects a non-ASCII connector name with an actionable issue', () => {
    const result = parseMcpServersJson(JSON.stringify({
      mcpServers: {
        '宏景HCM': { type: 'streamableHttp', url: 'https://mcp.example.com/mcp' },
      },
    }))
    expect(result).toEqual({
      ok: true,
      servers: [],
      issues: [{ name: '宏景HCM', code: 'invalidName' }],
    })
  })

  it('reports unsupported stdio entries, bad fields and duplicate trimmed names', () => {
    const result = parseMcpServersJson(JSON.stringify({
      mcpServers: {
        local: { type: 'stdio', command: 'npx' },
        badtype: { type: 'websocket', url: 'https://mcp.example.com/mcp' },
        nope: { type: 'sse' },
        badfields: {
          type: 'streamableHttp',
          url: 'https://mcp.example.com/mcp',
          name: 123,
          timeout: 0,
          headers: { X: 1 },
          allowAppToolCalls: 'maybe',
          elicitation: 'url',
          enableTasks: 'yes',
          maxMessageBytes: 0,
          oauth: 'yes',
        },
        toolong: {
          name: '宏'.repeat(121),
          type: 'sse',
          url: 'https://mcp.example.com/long',
        },
        dup: { type: 'sse', url: 'https://mcp.example.com/a' },
        ' dup ': { type: 'sse', url: 'https://mcp.example.com/b' },
      },
    }))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.servers).toEqual([{
      name: 'dup',
      transport: 'sse',
      url: 'https://mcp.example.com/a',
      allowAppToolCalls: 'allow',
    }])
    expect(result.issues).toEqual(expect.arrayContaining([
      { name: 'local', code: 'stdioNotSupported' },
      { name: 'badtype', code: 'unsupportedType', detail: 'websocket' },
      { name: 'nope', code: 'missingUrl' },
      { name: 'badfields', code: 'invalidField', detail: 'timeout' },
      { name: 'badfields', code: 'invalidField', detail: 'name' },
      { name: 'badfields', code: 'invalidHeaders' },
      { name: 'badfields', code: 'invalidField', detail: 'allowAppToolCalls' },
      { name: 'badfields', code: 'invalidField', detail: 'elicitation' },
      { name: 'badfields', code: 'invalidField', detail: 'enableTasks' },
      { name: 'badfields', code: 'invalidField', detail: 'maxMessageBytes' },
      { name: 'badfields', code: 'invalidOAuth' },
      { name: 'dup', code: 'duplicateName' },
      { name: 'toolong', code: 'invalidField', detail: 'name' },
    ]))
  })

  it('returns fatal parse errors for invalid JSON and missing mcpServers', () => {
    expect(parseMcpServersJson('{')).toEqual({ ok: false, error: 'invalid-json' })
    expect(parseMcpServersJson('{}')).toEqual({ ok: false, error: 'missing-mcp-servers' })
    expect(parseMcpServersJson('{"mcpServers":{}}')).toEqual({ ok: false, error: 'missing-mcp-servers' })
  })
})

describe('ConnectorsPage JSON drag-and-drop import', () => {
  let container: HTMLDivElement | undefined
  let root: Root | undefined

  afterEach(() => {
    if (root) act(() => root!.unmount())
    container?.remove()
    container = undefined
    root = undefined
    vi.restoreAllMocks()
  })

  async function renderPage(call: ReturnType<typeof vi.fn>) {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root!.render(React.createElement(ConnectorsPage, { connection: { rpc: { call } } as any }))
      await Promise.resolve()
      await Promise.resolve()
    })
    return container
  }

  function dropFile(target: Element, content: string) {
    const event = new Event('drop', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'dataTransfer', {
      value: {
        types: ['Files'],
        files: [{ name: 'mcp.json', size: content.length, text: async () => content }],
      },
    })
    target.dispatchEvent(event)
  }

  it('imports a dropped mcp.json through mcp-apps/servers/upsert and shows a result', async () => {
    const call = vi.fn(async (_: string, endpoint: string, payload?: any): Promise<any> => {
      if (endpoint === 'mcp-apps/servers/status') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/servers/config') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/tasks/list') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/servers/upsert') return { ok: true, value: { server: { name: payload?.name } } }
      return { ok: true, value: null }
    })
    const page = await renderPage(call)

    await act(async () => {
      dropFile(page.querySelector('[data-mcp-apps-connectors]')!, sampleJson)
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/servers/upsert', {
      name: 'hongjing-hcm',
      transport: 'streamable-http',
      url: 'https://svn.hjsoft.com.cn:8088/mcp',
      headers: { 'X-MCP-APP-ID': 'ai' },
      toolCallTimeoutMs: 30000,
      allowAppToolCalls: 'allow',
      displayName: '',
    })
    const notice = page.querySelector('[data-mcp-apps-import-notice]')!
    expect(notice.getAttribute('role')).toBe('status')
    expect(notice.textContent).toContain('Imported 1 server(s), updated 0, skipped 0.')
  })

  it('updates UI-managed servers that already exist by name', async () => {
    const call = vi.fn(async (_: string, endpoint: string, payload?: any): Promise<any> => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true,
          value: [{
            name: 'hongjing-hcm',
            transport: 'streamable-http',
            connected: true,
            toolCount: 0,
            uiToolCount: 0,
            source: 'ui',
            authKind: 'none',
          }],
        }
      }
      if (endpoint === 'mcp-apps/servers/config') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/tasks/list') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/servers/upsert') return { ok: true, value: { server: { name: payload?.name } } }
      return { ok: true, value: null }
    })
    const page = await renderPage(call)

    await act(async () => {
      dropFile(page.querySelector('[data-mcp-apps-connectors]')!, sampleJson)
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/servers/upsert', expect.objectContaining({
      name: 'hongjing-hcm',
      allowAppToolCalls: 'allow',
    }))
    const notice = page.querySelector('[data-mcp-apps-import-notice]')!
    expect(notice.getAttribute('role')).toBe('status')
    expect(notice.textContent).toContain('Imported 0 server(s), updated 1, skipped 0.')
  })

  it('reports a YAML-defined server that the host refuses to overwrite as skipped', async () => {
    const call = vi.fn(async (_: string, endpoint: string): Promise<any> => {
      if (endpoint === 'mcp-apps/servers/status') {
        return {
          ok: true,
          value: [{
            name: 'hongjing-hcm',
            transport: 'streamable-http',
            connected: true,
            toolCount: 0,
            uiToolCount: 0,
            source: 'yaml',
            authKind: 'none',
          }],
        }
      }
      if (endpoint === 'mcp-apps/servers/config') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/tasks/list') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/servers/upsert') {
        return { ok: false, error: { message: 'Server "hongjing-hcm" is configured in cordis.patch.yml and cannot be modified from the UI' } }
      }
      return { ok: true, value: null }
    })
    const page = await renderPage(call)

    await act(async () => {
      dropFile(page.querySelector('[data-mcp-apps-connectors]')!, sampleJson)
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    expect(call).toHaveBeenCalledWith('/api', 'mcp-apps/servers/upsert', expect.objectContaining({ name: 'hongjing-hcm' }))
    const notice = page.querySelector('[data-mcp-apps-import-notice]')!
    expect(notice.getAttribute('role')).toBe('alert')
    expect(notice.textContent).toContain('Imported 0 server(s), updated 0, skipped 1.')
    expect(notice.textContent).toContain('cordis.patch.yml')
  })

  it('shows an error notice for a file without an mcpServers object', async () => {
    const call = vi.fn(async (_: string, endpoint: string): Promise<any> => {
      if (endpoint === 'mcp-apps/servers/status') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/servers/config') return { ok: true, value: [] }
      if (endpoint === 'mcp-apps/tasks/list') return { ok: true, value: [] }
      return { ok: true, value: null }
    })
    const page = await renderPage(call)

    await act(async () => {
      dropFile(page.querySelector('[data-mcp-apps-connectors]')!, '{"something":{}}')
      await new Promise(resolve => setTimeout(resolve, 0))
    })

    const notice = page.querySelector('[data-mcp-apps-import-notice]')!
    expect(notice.getAttribute('role')).toBe('alert')
    expect(notice.textContent).toContain('The JSON must contain a non-empty "mcpServers" object.')
    expect(call).not.toHaveBeenCalledWith('/api', 'mcp-apps/servers/upsert', expect.anything())
  })
})
