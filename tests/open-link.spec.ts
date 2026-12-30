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
    expect(openExternalUrl('https://example.com', open, false)).toBe(true)
    expect(open).toHaveBeenCalledWith('https://example.com')
  })

  it('reports a blocked popup when the browser returns null', () => {
    expect(openExternalUrl('https://example.com', () => null, false)).toBe(false)
  })

  it('reports failure when the opener throws', () => {
    expect(openExternalUrl('https://example.com', () => {
      throw new Error('blocked')
    }, false)).toBe(false)
  })

  it('opens the actual URL and severs opener in a normal browser', () => {
    const handle = { opener: {} as unknown }
    const open = vi.fn(() => handle)
    vi.stubGlobal('window', { open, navigator: { userAgent: 'Chrome' } })

    try {
      expect(openExternalUrl('https://example.com/report?id=7')).toBe(true)
      expect(open).toHaveBeenCalledWith('https://example.com/report?id=7', '_blank')
      expect(handle.opener).toBeNull()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('treats a denied in-app window as delivered on DSH Desktop, where the main process opens http(s) externally', () => {
    // DSH's Electron main process handles http(s) URLs from window.open with
    // shell.openExternal and always returns deny, so the renderer receives null.
    const open = vi.fn(() => null)
    expect(openExternalUrl('https://example.com/report?id=7', open, true)).toBe(true)
    expect(open).toHaveBeenCalledWith('https://example.com/report?id=7')
    vi.stubGlobal('window', { dshDesktop: {}, open: () => null })
    try {
      expect(openExternalUrl('https://example.com/report')).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('still reports a genuinely blocked popup with the default opener in a normal browser', () => {
    vi.stubGlobal('navigator', { userAgent: 'Chrome' })
    vi.stubGlobal('window', { open: () => null })
    try {
      expect(openExternalUrl('https://example.com/report')).toBe(false)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
