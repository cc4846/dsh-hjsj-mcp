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

  it('opens a detached blank window and navigates it, instead of trusting a noopener return value', () => {
    // `window.open(url, '_blank', 'noopener')` returns null by specification even
    // when the tab opened, which used to turn every successful open into a
    // "cannot open this link" error in the View.
    const replace = vi.fn()
    const handle = { opener: {} as unknown, location: { replace } }
    const open = vi.fn(() => handle)
    vi.stubGlobal('window', { open })

    try {
      expect(openExternalUrl('https://example.com/report?id=7')).toBe(true)
      // No `noopener` feature string, or the handle would be null again.
      expect(open).toHaveBeenCalledWith('about:blank', '_blank')
      expect(handle.opener).toBeNull()
      expect(replace).toHaveBeenCalledWith('https://example.com/report?id=7')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('still reports a genuinely blocked popup with the default opener', () => {
    vi.stubGlobal('window', { open: () => null })
    try {
      expect(openExternalUrl('https://example.com/report')).toBe(false)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
