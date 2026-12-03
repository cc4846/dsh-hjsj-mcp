import { describe, it, expect } from 'vitest'
import { resultHasViews } from '../src/client/McpAppToolView'

describe('resultHasViews', () => {
  it('accepts a result whose structuredContent carries views', () => {
    expect(resultHasViews({ content: [], structuredContent: { views: [{ viewType: 'table' }] } })).toBe(true)
  })

  it('accepts viewResourceIds as a fallback signal', () => {
    expect(resultHasViews({ structuredContent: { viewResourceIds: ['view://x'] } })).toBe(true)
  })

  it('rejects plain text results and empty view arrays', () => {
    expect(resultHasViews({ content: [{ type: 'text', text: 'ok' }] })).toBe(false)
    expect(resultHasViews({ structuredContent: { views: [] } })).toBe(false)
    expect(resultHasViews(null)).toBe(false)
    expect(resultHasViews('text')).toBe(false)
  })
})
