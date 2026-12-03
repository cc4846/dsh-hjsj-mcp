import { describe, it, expect, vi } from 'vitest'
import { openExternalUrl, toSafeExternalUrl } from '../src/client/open-link'

describe('toSafeExternalUrl', () => {
  it('accepts ordinary http(s) links', () => {
    expect(toSafeExternalUrl('https://example.com/leave?year=2026')).toBe('https://example.com/leave?year=2026')
    expect(toSafeExternalUrl('http://127.0.0.1:8080/report')).toBe('http://127.0.0.1:8080/report')
  })

  it('rejects non-http(s) schemes a view must not hand to the OS', () => {
    expect(toSafeExternalUrl('javascript:alert(1)')).toBeNull()
    expect(toSafeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(toSafeExternalUrl('file:///C:/Windows/System32/calc.exe')).toBeNull()
    expect(toSafeExternalUrl('mailto:hr@example.com')).toBeNull()
    expect(toSafeExternalUrl('ms-settings:privacy')).toBeNull()
  })

  it('rejects URLs carrying embedded credentials', () => {
    expect(toSafeExternalUrl('https://user:pass@example.com/')).toBeNull()
    expect(toSafeExternalUrl('https://user@example.com/')).toBeNull()
  })

  it('rejects missing, non-string, empty, unparsable, and over-long input', () => {
    expect(toSafeExternalUrl(undefined)).toBeNull()
    expect(toSafeExternalUrl(42)).toBeNull()
    expect(toSafeExternalUrl('')).toBeNull()
    expect(toSafeExternalUrl('not a url')).toBeNull()
    expect(toSafeExternalUrl(`https://example.com/${'a'.repeat(5000)}`)).toBeNull()
  })
})

describe('openExternalUrl', () => {
  it('reports success when the browser returns a window handle', () => {
    const open = vi.fn(() => ({}) as unknown)
    expect(openExternalUrl('https://example.com', open)).toBe(true)
    expect(open).toHaveBeenCalledWith('https://example.com')
  })

  it('reports a blocked popup when the browser returns null', () => {
    expect(openExternalUrl('https://example.com', () => null)).toBe(false)
  })

  it('reports failure when the opener throws', () => {
    expect(openExternalUrl('https://example.com', () => {
      throw new Error('blocked')
    })).toBe(false)
  })
})
