/** True for the loopback hosts a local dev server binds to (`127.0.0.0/8`, `localhost`, `::1`). */
function isLoopbackHost(host: string): boolean {
  const cleanHost = host.toLowerCase().replace(/^\[|\]$/g, '')
  if (cleanHost === 'localhost' || cleanHost === '::1') return true
  const ipv4Match = cleanHost.match(/^127\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  return !!ipv4Match && ipv4Match.slice(1).every(octet => Number(octet) <= 255)
}

function isPrivateOrLoopbackHost(host: string): boolean {
  const cleanHost = host.toLowerCase().replace(/^\[|\]$/g, '')
  if (isLoopbackHost(cleanHost) || cleanHost === '0.0.0.0') return true
  if (cleanHost.startsWith('fe80:')) return true

  const ipv4Match = cleanHost.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (ipv4Match) {
    const [, o1, o2, o3, o4] = ipv4Match.map(Number)
    if (o1 > 255 || o2 > 255 || o3 > 255 || o4 > 255) return true
    if (o1 === 10) return true // Private 10.0.0.0/8
    if (o1 === 172 && o2 >= 16 && o2 <= 31) return true // Private 172.16.0.0/12
    if (o1 === 192 && o2 === 168) return true // Private 192.168.0.0/16
    if (o1 === 169 && o2 === 254) return true // Link-local 169.254.0.0/16
    if (o1 === 0) return true
  }
  return false
}

const DOMAIN_PATTERN = /^([a-zA-Z0-9][-a-zA-Z0-9]*\.)+[a-zA-Z]{2,}$/
const PUBLIC_IPV4_PATTERN = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/

/**
 * Sanitizes the `_meta.ui.csp` / permission declarations of an MCP App into
 * CSP sources.
 *
 * Plain `http:`/`ws:` sources are allowed only for loopback hosts, because a local
 * dev server (Vite, for example) serves its module graph over plain HTTP while
 * the app itself has to stay under the host-injected CSP. Loopback is exempt
 * from mixed-content blocking, so this cannot downgrade a public origin;
 * every other private/link-local host is still rejected. Nothing else about
 * the policy changes: no wildcards, no schemes other than http(s)/ws(s), no
 * paths, no injection-shaped input.
 */
export function sanitizeDomains(rawDomains?: unknown): string[] {
  if (!Array.isArray(rawDomains)) return []
  return rawDomains
    .filter((d): d is string => typeof d === 'string')
    .map(d => d.trim())
    .filter(d => {
      if (d === '*' || d.includes(';') || d.includes(' ') || d.includes('<!--') || d.includes('-->')) return false

      const schemeMatch = /^(http|https|wss|ws):\/\//i.exec(d)
      const scheme = schemeMatch?.[1]?.toLowerCase()
      const hostWithPort = schemeMatch ? d.slice(schemeMatch[0].length) : d
      if (hostWithPort.includes('://')) return false
      // A CSP source is an origin, never a URL with a path.
      if (hostWithPort.includes('/')) return false

      // Split host[:port], keeping an IPv6 literal (`[::1]:5173`) in one piece.
      let host: string
      if (hostWithPort.startsWith('[')) {
        const close = hostWithPort.indexOf(']')
        if (close < 0) return false
        host = hostWithPort.slice(0, close + 1)
        const rest = hostWithPort.slice(close + 1)
        if (rest !== '' && !/^:\d{1,5}$/.test(rest)) return false
      } else {
        const parts = hostWithPort.split(':')
        if (parts.length > 2) return false
        if (parts.length === 2 && !/^\d{1,5}$/.test(parts[1])) return false
        host = parts[0]
      }
      if (scheme === 'http' || scheme === 'ws') {
        // Plaintext (http/ws) is only ever allowed to loopback; a public host must use https/wss.
        return isLoopbackHost(host)
      }
      if (isPrivateOrLoopbackHost(host)) return false

      const hostToCheck = host.startsWith('*.') ? host.slice(2) : host
      return DOMAIN_PATTERN.test(hostToCheck) || PUBLIC_IPV4_PATTERN.test(hostToCheck)
    })
}

export function buildDynamicCsp(
  csp?: Record<string, string[]>,
  permissions?: Record<string, string[]>
): string {
  const resourceDomains = [
    ...sanitizeDomains(csp?.resourceDomains),
    ...sanitizeDomains(permissions?.resourceDomains),
  ]

  const connectDomains = [
    ...sanitizeDomains(csp?.connectDomains),
    ...sanitizeDomains(permissions?.connectDomains),
  ]

  const frameDomains = [
    ...sanitizeDomains(csp?.frameDomains),
    ...sanitizeDomains(permissions?.frameDomains),
  ]

  const resourceStr = resourceDomains.length > 0 ? ` ${resourceDomains.join(' ')}` : ''
  const connectStr = connectDomains.length > 0 ? ` 'self' data: blob: ${connectDomains.join(' ')}` : " 'self' data: blob:"
  const frameStr = frameDomains.length > 0 ? ` ${frameDomains.join(' ')}` : " 'none'"

  return [
    "default-src 'none'",
    `script-src 'unsafe-inline' 'unsafe-eval' blob: data:${resourceStr}`.trim(),
    `style-src 'unsafe-inline' blob: data:${resourceStr}`.trim(),
    `img-src data: blob:${resourceStr}`.trim(),
    `font-src data: blob:${resourceStr}`.trim(),
    `media-src data: blob:${resourceStr}`.trim(),
    `connect-src${connectStr}`.trim(),
    `frame-src${frameStr}`.trim(),
    `worker-src blob: data:`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
}

/** Id and rules of the host stylesheet injected into every app document. */
export const HOST_STYLE_ID = 'mcp-apps-host-styles'

/**
 * The card's height is carried by the iframe, so scrollbars inside the app are
 * chrome without a purpose: the wheel and trackpad still scroll the content.
 */
export const HOST_STYLE_CSS =
  'html,body,*{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar,*::-webkit-scrollbar{width:0;height:0}'

export function withContentSecurityPolicy(
  html: string,
  csp?: Record<string, string[]>,
  permissions?: Record<string, string[]>
): string {
  const policy = buildDynamicCsp(csp, permissions)
  const metaTag = `<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policy)}">`
  const styleTag = `<style id="${HOST_STYLE_ID}">${HOST_STYLE_CSS}</style>`

  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    const meta = doc.createElement('meta')
    meta.httpEquiv = 'Content-Security-Policy'
    meta.content = policy
    const style = doc.createElement('style')
    style.id = HOST_STYLE_ID
    style.textContent = HOST_STYLE_CSS
    if (doc.head.firstChild) {
      doc.head.insertBefore(meta, doc.head.firstChild)
      doc.head.insertBefore(style, meta.nextSibling)
    } else {
      doc.head.appendChild(meta)
      doc.head.appendChild(style)
    }
    return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML
  }

  // No DOMParser available (e.g. non-browser environment): don't attempt to
  // locate <head> with a regex, since it can be defeated by content that
  // merely looks like a head tag (comments, attribute values, etc). The
  // HTML parser hoists a leading <meta> into <head> before any script can
  // run, so prepending it at the very start of the document is sufficient
  // and cannot be bypassed by anything appearing later in the markup.
  const prefix = metaTag + styleTag
  const doctypeMatch = html.match(/^\s*<!doctype[^>]*>/i)
  if (doctypeMatch) {
    const [doctype] = doctypeMatch
    return html.slice(0, doctype.length) + prefix + html.slice(doctype.length)
  }
  return prefix + html
}

function escapeAttribute(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
}
