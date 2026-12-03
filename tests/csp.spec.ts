import { describe, it, expect, afterEach } from 'vitest'
import { JSDOM } from 'jsdom'
import { sanitizeDomains, buildDynamicCsp, withContentSecurityPolicy } from '../src/client/csp'

describe('Dynamic CSP Sanitization & Synthesis', () => {
  it('strips comment injection, private/loopback IPs, and bare http', () => {
    const raw = [
      '<!--comment-->https://evil.com',
      'http://insecure.com',
      '127.0.0.1:8080',
      'localhost',
      '192.168.1.1',
      '10.0.0.1',
      '169.254.1.1',
      'https://*.example.com',
      'wss://realtime.example.com',
      'api.example.com',
      'cdn.jsdelivr.net:443',
      '*', // Wildcard: MUST BE STRIPPED
      'evil.com; script-src *', // Semicolon injection: MUST BE STRIPPED
      'malicious space.com', // Spaces: MUST BE STRIPPED
    ]
    const sanitized = sanitizeDomains(raw)
    expect(sanitized).toEqual([
      'https://*.example.com',
      'wss://realtime.example.com',
      'api.example.com',
      'cdn.jsdelivr.net:443',
    ])
  })

  it('allows plain http/ws only to loopback hosts', () => {
    const sanitized = sanitizeDomains([
      'http://127.0.0.1:5173',
      'http://localhost:5173',
      'http://[::1]:5173',
      'http://127.1.2.3',
      'http://192.168.1.10:5173',
      'http://10.0.0.5',
      'http://example.com',
      'http://127.0.0.1:5173/app.js',
      'ws://127.0.0.1:5173',
      'ws://example.com',
      'https://127.0.0.1',
    ])
    expect(sanitized).toEqual([
      'http://127.0.0.1:5173',
      'http://localhost:5173',
      'http://[::1]:5173',
      'http://127.1.2.3',
      'ws://127.0.0.1:5173',
    ])
  })

  it('puts a loopback dev server into the CSP it synthesizes', () => {
    const policy = buildDynamicCsp({
      resourceDomains: ['http://127.0.0.1:5173'],
      connectDomains: ['http://127.0.0.1:5173', 'ws://127.0.0.1:5173'],
    })
    expect(policy).toContain("script-src 'unsafe-inline' 'unsafe-eval' blob: data: http://127.0.0.1:5173")
    expect(policy).toContain('connect-src')
    expect(policy).toContain('ws://127.0.0.1:5173')
    expect(policy).not.toContain('http://insecure.com')
  })

  it('buildDynamicCsp does not contain bare https: in img-src', () => {
    const csp = buildDynamicCsp()
    expect(csp).not.toMatch(/img-src[^;]*\bhttps:\b/)
    expect(csp).toContain('img-src data: blob:')
  })

  it('injects meta tag as the very first element of head', () => {
    const html = '<html><head><script src="app.js"></script><title>App</title></head><body></body></html>'
    const result = withContentSecurityPolicy(html)
    const dom = new JSDOM(result)
    expect(dom.window.document.head.firstElementChild?.outerHTML).toContain('Content-Security-Policy')
  })

  it('builds restrictive CSP with fallback when domains are empty', () => {
    const policy = buildDynamicCsp()
    expect(policy).toContain("default-src 'none'")
    expect(policy).toContain("script-src 'unsafe-inline' 'unsafe-eval' blob: data:")
    expect(policy).toContain("form-action 'none'")
    expect(policy).toContain("base-uri 'none'")
  })

  it('incorporates valid resource and connect domains into CSP', () => {
    const policy = buildDynamicCsp(
      { resourceDomains: ['cdn.example.com'], connectDomains: ['api.example.com'] },
      { connectDomains: ['ws.example.com'] }
    )

    expect(policy).toContain('cdn.example.com')
    expect(policy).toContain("connect-src 'self' data: blob: api.example.com ws.example.com")
  })

  it('injects meta CSP tag into HTML document head', () => {
    const html = '<html><head><title>Test App</title></head><body>Hello</body></html>'
    const result = withContentSecurityPolicy(html, { resourceDomains: ['cdn.example.com'] })

    expect(result).toContain('<meta http-equiv="Content-Security-Policy" content="')
    expect(result).toContain('cdn.example.com')
    expect(result).toContain('<title>Test App</title>')
  })
})

const HOSTILE_INPUTS: Array<[string, string]> = [
  ['comment-injected head', '<script>x</script><!--<head>--><head>'],
  ['no head at all', '<body>no head here</body>'],
  ['uppercase HEAD', '<HEAD><script>y</script></HEAD>'],
  ['head with attribute containing >', '<head data-x="&gt;"><script>z</script></head>'],
  ['script before head', '<script>before</script><head></head>'],
  ['leading doctype', '<!doctype html><html><head><script>w</script></head></html>'],
]

function assertMetaIsFirstAndPrecedesAllScripts(html: string) {
  const dom = new JSDOM(html)
  const head = dom.window.document.head
  expect(head).toBeTruthy()

  const meta = head.querySelector('meta[http-equiv="Content-Security-Policy"]')
  expect(meta).toBeTruthy()

  const allNodes = Array.from(dom.window.document.querySelectorAll('*'))
  const metaIndex = allNodes.indexOf(meta as Element)
  const scripts = Array.from(dom.window.document.querySelectorAll('script'))
  for (const script of scripts) {
    expect(allNodes.indexOf(script)).toBeGreaterThan(metaIndex)
  }
}

describe('CSP meta injection hardening against hostile HTML', () => {
  const originalDOMParser = (globalThis as any).DOMParser

  afterEach(() => {
    if (originalDOMParser) (globalThis as any).DOMParser = originalDOMParser
    else delete (globalThis as any).DOMParser
  })

  describe('regex fallback path (no DOMParser)', () => {
    it.each(HOSTILE_INPUTS)('places CSP meta before any script for: %s', (_label, html) => {
      delete (globalThis as any).DOMParser
      expect(typeof (globalThis as any).DOMParser).toBe('undefined')
      const result = withContentSecurityPolicy(html)
      assertMetaIsFirstAndPrecedesAllScripts(result)
    })
  })

  it('injects the host stylesheet that hides inner scrollbars', () => {
    const result = withContentSecurityPolicy('<!doctype html><html><head></head><body></body></html>')
    expect(result).toContain('id="mcp-apps-host-styles"')
    expect(result).toContain('scrollbar-width:none')
  })

  describe('DOMParser path', () => {
    const parserDom = new JSDOM('')

    it.each(HOSTILE_INPUTS)('places CSP meta before any script for: %s', (_label, html) => {
      ;(globalThis as any).DOMParser = parserDom.window.DOMParser
      const result = withContentSecurityPolicy(html)
      assertMetaIsFirstAndPrecedesAllScripts(result)
    })
  })
})
