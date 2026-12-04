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
 * `window.open(url, '_blank', 'noopener,noreferrer')` returns `null` *by
 * specification* whenever `noopener` is requested — even though the tab really
 * opened. Using it made every successful open look like a blocked popup, so the
 * View reported "cannot open this link" on a link the browser had actually
 * opened. Instead, open a blank window, sever `opener`, and navigate it: the
 * isolation outcome is the same (the opened page cannot reach `window.opener`,
 * and a navigation from `about:blank` carries no referrer), while a genuine
 * popup block is still observable as `null`.
 */
export function openDetachedInNewWindow(url: string): Window | null {
  const handle = window.open('about:blank', '_blank')
  if (!handle) return null
  try {
    handle.opener = null
  } catch {
    // Cross-origin handle: navigating it below is still worth attempting.
  }
  try {
    handle.location.replace(url)
  } catch {
    return null
  }
  return handle
}

/**
 * Opens an already-validated URL in a new browser tab and reports whether the
 * browser accepted it. A `null`/`undefined` return from the opener means a
 * popup blocker (or a host that does not allow popups) refused the open; the
 * caller reports `isError` to the app so it can offer a manual fallback.
 */
export function openExternalUrl(url: string, open: OpenWindow = openDetachedInNewWindow): boolean {
  try {
    const handle = open(url)
    return handle !== null && handle !== undefined
  } catch {
    return false
  }
}
