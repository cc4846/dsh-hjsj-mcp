// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { isProcessCollapsed, processRootFor, processToggleFor } from '../src/client/McpAppToolView'

describe('DSH process disclosure helpers', () => {
  it('finds the DSH 0.4 process root and its header toggle from a nested iframe', () => {
    document.body.innerHTML = `
      <div data-step-process data-chat-group-key="g1">
        <div><button aria-expanded="false" aria-controls="body-1">已完成</button></div>
        <div data-step-process-body id="body-1"><div data-step-process-content><iframe id="app"></iframe></div></div>
      </div>
    `
    const iframe = document.getElementById('app')!
    const root = processRootFor(iframe)!
    expect(root.dataset.stepProcess).toBe('')
    const toggle = processToggleFor(root)!
    expect(toggle.textContent).toBe('已完成')
    expect(isProcessCollapsed(root)).toBe(true)
  })

  it('treats a hidden or collapsing DSH 0.4 process root as collapsed', () => {
    document.body.innerHTML = `
      <div data-step-process hidden="until-found">
        <div><button aria-expanded="true" aria-controls="body-1">已完成</button></div>
        <div data-step-process-body id="body-1"><span id="app"></span></div>
      </div>
    `
    const root = processRootFor(document.getElementById('app')!)!
    expect(isProcessCollapsed(root)).toBe(true)
    root.removeAttribute('hidden')
    root.setAttribute('data-chat-motion', 'collapse')
    expect(isProcessCollapsed(root)).toBe(true)
    root.removeAttribute('data-chat-motion')
    expect(isProcessCollapsed(root)).toBe(false)
  })

  it('supports the legacy data-turn-process disclosure', () => {
    document.body.innerHTML = `
      <div data-turn-process>
        <button data-turn-process>工具过程</button>
        <div><span id="legacy"></span></div>
      </div>
    `
    const root = processRootFor(document.getElementById('legacy')!)!
    expect(root.hasAttribute('data-turn-process')).toBe(true)
    const toggle = processToggleFor(root)!
    expect(toggle.tagName).toBe('BUTTON')
    expect(isProcessCollapsed(root)).toBe(true)
    toggle.setAttribute('data-open', '')
    expect(isProcessCollapsed(root)).toBe(false)
  })

  it('returns null for elements outside a process disclosure', () => {
    document.body.innerHTML = '<div id="outside"></div>'
    expect(processRootFor(document.getElementById('outside')!)).toBeNull()
  })
})
