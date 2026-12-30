const ALLOWED_PROTOCOLS = new Set(['http:', 'https:'])
const MAX_URL_LENGTH = 4096

/**
 * Validates a URL an MCP App asked the host to open (`ui/open-link`).
 *
 * Only `http`/`https` reach the OS browser: `javascript:`, `data:`, `file:`,
 * and custom application schemes are refused, as are URLs carrying embedded
 * credentials (the app must not smuggle a login URL that looks like another
 * site). Returns `null` when the URL must not be opened.
 */
export function toSafeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_URL_LENGTH) return null
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (!ALLOWED_PROTOCOLS.has(url.protocol)) return null
  if (url.username !== '' || url.password !== '') return null
  return url.toString()
}

type OpenWindow = (url: string) => unknown

/**
 * Default opener.
 *
 * Opens the actual URL rather than `about:blank`: DSH Desktop's Electron main
 * process intercepts http(s) window-open requests and hands them to the OS
 * browser, while denying an in-app window (the renderer therefore receives
 * `null`). Opening `about:blank` is ignored by that handler, which made every
 * View link look blocked on Desktop. In a normal browser a successful open
 * returns the new window, whose `opener` we sever immediately.
 */
export function openInNewWindow(url: string): Window | null {
  const handle = window.open(url, '_blank')
  if (!handle) return null
  try {
    handle.opener = null
  } catch {
    // A cross-origin handle can refuse the opener write; the link still opened.
  }
  return handle
}

/** DSH Desktop runs in Electron, where the main-process window-open handler opens http(s) URLs externally. */
export function isDesktopRenderer(): boolean {
  try {
    if (typeof window !== 'undefined' && 'dshDesktop' in window) return true
    return typeof navigator !== 'undefined' && /\bElectron\//i.test(navigator.userAgent)
  } catch {
    return false
  }
}

/**
 * Opens an already-validated URL in a new browser tab and reports whether the
 * browser accepted it. A `null`/`undefined` return from the opener means a
 * popup blocker refused the open — except in DSH Desktop, where the handler
 * always denies the in-app window after opening the URL externally. The caller
 * reports `isError` on failure so the host can offer a manual fallback link.
 */
export function openExternalUrl(url: string, open: OpenWindow = openInNewWindow, desktop = isDesktopRenderer()): boolean {
  try {
    const handle = open(url)
    if (handle !== null && handle !== undefined) return true
    return desktop
  } catch {
    return false
  }
}
