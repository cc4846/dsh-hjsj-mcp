import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { ClientConnectionRpc } from './McpAppToolView'
import { useSurfaceColors } from './surface'
import { useTranslate } from './i18n'
import { MAX_SERVER_DISPLAY_NAME_LENGTH } from '../constants'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    .filter(el => el.getAttribute('aria-hidden') !== 'true')
}

export function trapFocusInContainer(e: KeyboardEvent, container: HTMLElement): void {
  if (e.key !== 'Tab') return
  const focusables = getFocusableElements(container)
  if (focusables.length === 0) {
    e.preventDefault()
    return
  }
  const first = focusables[0]!
  const last = focusables[focusables.length - 1]!
  const active = document.activeElement
  if (e.shiftKey) {
    if (active === first || !(active instanceof Node) || !container.contains(active)) {
      e.preventDefault()
      last.focus()
    }
  } else if (active === last || !(active instanceof Node) || !container.contains(active)) {
    e.preventDefault()
    first.focus()
  }
}

export interface MaskedOAuthConfig {
  grantType: 'authorization_code' | 'client_credentials'
  clientId?: string
  hasClientSecret: boolean
  scopes?: string[]
  forwardHeaders?: boolean
}

export interface MaskedUiServerConfig {
  name: string
  displayName?: string
  transport: 'sse' | 'streamable-http'
  url: string
  headers: Record<string, string>
  secretKeys: string[]
  oauth?: true | MaskedOAuthConfig
  toolCallTimeoutMs?: number
  allowAppToolCalls: 'deny' | 'approve' | 'allow'
  allowAppMessages?: 'deny' | 'approve' | 'allow'
  elicitation?: 'deny' | 'form'
  enableTasks: boolean
  maxMessageBytes?: number
  reconnectOptions?: { maxRetries?: number; initialDelayMs?: number; maxDelayMs?: number; backoffFactor?: number }
  hasExternalUrl?: boolean
}

export interface ProbeResult {
  ok: boolean
  transport?: 'streamable-http' | 'sse'
  auth: 'none' | 'oauth-dcr' | 'oauth-static' | 'header'
  hasExternalUrl: boolean
  serverName?: string
  error?: string
}

export interface AddConnectorModalProps {
  connection: ClientConnectionRpc
  mode: 'create' | 'edit'
  initialConfig?: MaskedUiServerConfig
  onClose: () => void
  onSaved: () => void
}

type AuthMode = 'none' | 'header' | 'oauth-dcr' | 'oauth-static' | 'oauth-m2m'

interface HeaderEntry {
  id: number
  key: string
  value: string
  isMaskedSecret: boolean
}

const LOCAL_SERVER_NAME_REGEX = /^(?!.*__)(?!.*_$)[a-zA-Z0-9_-]+$/
const FORBIDDEN_NAMES = new Set(['__proto__', 'constructor', 'prototype'])

export function slugifyServerName(input: string): string {
  const slug = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/__+/g, '_')
    .replace(/-{2,}/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
  return slug
}

function isValidServerSlug(slug: string): boolean {
  return slug.length > 0 && !FORBIDDEN_NAMES.has(slug) && LOCAL_SERVER_NAME_REGEX.test(slug)
}

function getOriginSafe(rawUrl: string): string | null {
  try {
    return new URL(rawUrl.trim()).origin
  } catch {
    return null
  }
}

function initialAuthMode(cfg?: MaskedUiServerConfig): AuthMode {
  if (!cfg) return 'none'
  if (cfg.oauth === true) return 'oauth-dcr'
  if (cfg.oauth && typeof cfg.oauth === 'object') {
    return cfg.oauth.grantType === 'client_credentials' ? 'oauth-m2m' : 'oauth-static'
  }
  if (Object.keys(cfg.headers ?? {}).length > 0) return 'header'
  return 'none'
}

export function AddConnectorModal({ connection, mode, initialConfig, onClose, onSaved }: AddConnectorModalProps) {
  const t = useTranslate()
  const surface = useSurfaceColors()
  // The native select popup is painted from the option background, which falls
  // back to Canvas (~black) when the host token is missing; reuse the dialog
  // surface so the open list matches the form.
  const selectStyle: React.CSSProperties = { ...SELECT_STYLE, ...surface }
  const selectPopupStyle = {
    '--mcp-apps-popup-bg': surface.background,
    '--mcp-apps-popup-fg': surface.color,
  } as React.CSSProperties
  const isEdit = mode === 'edit' && Boolean(initialConfig)

  const [step, setStep] = useState<'url' | 'configure'>(isEdit ? 'configure' : 'url')
  const [nameInput, setNameInput] = useState(initialConfig?.name ?? '')
  const [displayNameInput, setDisplayNameInput] = useState(initialConfig?.displayName ?? '')
  const [urlInput, setUrlInput] = useState(initialConfig?.url ?? '')
  const [transport, setTransport] = useState<'streamable-http' | 'sse'>(initialConfig?.transport ?? 'streamable-http')
  const [authMode, setAuthMode] = useState<AuthMode>(() => initialAuthMode(initialConfig))
  const [hasExternalUrl, setHasExternalUrl] = useState(() => initialConfig?.hasExternalUrl ?? true)
  // Headers reach the MCP endpoint in every auth mode; the OAuth flow reuses
  // them for same-origin requests, and `forwardHeaders` opts in to sending them
  // to a cross-origin authorization server too.
  const [forwardHeaders, setForwardHeaders] = useState(() =>
    Boolean(initialConfig?.oauth && initialConfig.oauth !== true && initialConfig.oauth.forwardHeaders))
  const [probeError, setProbeError] = useState<string | null>(null)

  // Header / Bearer auth state
  const [headerEntries, setHeaderEntries] = useState<HeaderEntry[]>(() => {
    if (!initialConfig) return [{ id: 1, key: 'Authorization', value: '', isMaskedSecret: false }]
    const secretSet = new Set(initialConfig.secretKeys ?? [])
    const entries = Object.entries(initialConfig.headers ?? {}).map(([k, v], i) => ({
      id: i + 1,
      key: k,
      value: v,
      isMaskedSecret: secretSet.has(k) && v === '',
    }))
    return entries.length > 0 ? entries : [{ id: 1, key: 'Authorization', value: '', isMaskedSecret: false }]
  })
  const [nextHeaderId, setNextHeaderId] = useState(() => (initialConfig ? Object.keys(initialConfig.headers ?? {}).length + 2 : 2))
  const [revealedHeaderIds, setRevealedHeaderIds] = useState<Set<number>>(() => new Set())

  // OAuth static / M2M state
  const [clientId, setClientId] = useState(() =>
    initialConfig?.oauth && initialConfig.oauth !== true ? (initialConfig.oauth.clientId ?? '') : ''
  )
  const [clientSecret, setClientSecret] = useState('')
  const [hasExistingClientSecret] = useState(() =>
    Boolean(initialConfig?.oauth && initialConfig.oauth !== true && initialConfig.oauth.hasClientSecret)
  )
  const [scopesInput, setScopesInput] = useState(() =>
    initialConfig?.oauth && initialConfig.oauth !== true ? (initialConfig.oauth.scopes?.join(' ') ?? '') : ''
  )

  // Advanced settings
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [timeoutInput, setTimeoutInput] = useState(() =>
    initialConfig?.toolCallTimeoutMs !== undefined ? String(initialConfig.toolCallTimeoutMs) : ''
  )
  const [allowAppToolCalls, setAllowAppToolCalls] = useState<'deny' | 'approve' | 'allow'>(initialConfig?.allowAppToolCalls ?? 'deny')
  const [enableTasks, setEnableTasks] = useState(initialConfig?.enableTasks ?? false)
  const [allowAppMessages, setAllowAppMessages] = useState<'deny' | 'approve' | 'allow'>(initialConfig?.allowAppMessages ?? 'approve')
  const [elicitation, setElicitation] = useState<'deny' | 'form'>(initialConfig?.elicitation ?? 'form')
  const [maxRetriesInput, setMaxRetriesInput] = useState(() =>
    initialConfig?.reconnectOptions?.maxRetries !== undefined ? String(initialConfig.reconnectOptions.maxRetries) : ''
  )

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
  )

  const effectiveSlug = useMemo(
    () => (isEdit && initialConfig ? initialConfig.name : slugifyServerName(nameInput)),
    [isEdit, initialConfig, nameInput]
  )

  const originChanged = useMemo(() => {
    if (!isEdit || !initialConfig) return false
    const oldOrigin = getOriginSafe(initialConfig.url)
    const newOrigin = getOriginSafe(urlInput)
    return Boolean(oldOrigin && newOrigin && oldOrigin !== newOrigin)
  }, [isEdit, initialConfig, urlInput])

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog) {
      const active = document.activeElement
      if (!(active instanceof Node) || !dialog.contains(active)) {
        const focusables = getFocusableElements(dialog)
        const preferred = focusables.find(el => el.tagName === 'INPUT' || el.tagName === 'SELECT') ?? focusables[0]
        preferred?.focus()
      }
    }
    return () => {
      const prev = previousFocusRef.current
      if (prev && prev.isConnected) {
        prev.focus()
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key === 'Tab' && dialogRef.current) {
        trapFocusInContainer(e, dialogRef.current)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [busy, onClose])

  const submitUpsert = async (override?: {
    transport?: 'streamable-http' | 'sse'
    authMode?: AuthMode
  }) => {
    if (!isValidServerSlug(effectiveSlug)) {
      setError(t('addConnector.error.name'))
      return
    }
    const trimmedUrl = urlInput.trim()
    if (!trimmedUrl) {
      setError(t('addConnector.error.url'))
      return
    }

    const activeTransport = override?.transport ?? transport
    const activeAuth = override?.authMode ?? authMode

    let parsedTimeout: number | undefined
    const trimmedTimeout = timeoutInput.trim()
    if (trimmedTimeout.length > 0) {
      const n = Number(trimmedTimeout)
      if (!Number.isFinite(n) || n < 1) {
        setError(t('addConnector.error.timeout'))
        return
      }
      parsedTimeout = Math.floor(n)
    }

    let parsedMaxRetries: number | undefined
    const trimmedRetries = maxRetriesInput.trim()
    if (trimmedRetries.length > 0) {
      const n = Number(trimmedRetries)
      if (!Number.isFinite(n) || n < 0) {
        setError(t('addConnector.error.retries'))
        return
      }
      parsedMaxRetries = Math.floor(n)
    }

    // One header editor serves every auth mode: a connector can carry stored
    // headers and OAuth at once (an OAuth-protected gateway that also wants an
    // application header), and `none` is still the explicit request for no
    // headers at all.
    let headers: Record<string, string> = {}
    const preserveHeaderKeys: string[] = []
    if (activeAuth !== 'none') {
      for (const entry of headerEntries) {
        const k = entry.key.trim()
        if (!k) continue
        if (entry.value.length > 0) {
          headers[k] = entry.value
        } else if (entry.isMaskedSecret && !originChanged) {
          headers[k] = ''
          preserveHeaderKeys.push(k)
        }
      }
      if (activeAuth === 'header' && Object.keys(headers).length === 0) {
        setError(t('addConnector.error.headers'))
        return
      }
    }

    let oauth: Record<string, unknown> | boolean = false
    const scopes = scopesInput
      .split(/[\s,]+/)
      .map(s => s.trim())
      .filter(Boolean)

    if (activeAuth === 'oauth-dcr') {
      oauth = scopes.length > 0 || forwardHeaders
        ? {
            grantType: 'authorization_code',
            ...(scopes.length > 0 ? { scopes } : {}),
            ...(forwardHeaders ? { forwardHeaders: true } : {}),
          }
        : true
    } else if (activeAuth === 'oauth-static' || activeAuth === 'oauth-m2m') {
      const grantType = activeAuth === 'oauth-m2m' ? 'client_credentials' : 'authorization_code'
      const trimmedClientId = clientId.trim()
      if (!trimmedClientId) {
        setError(t('addConnector.error.clientId'))
        return
      }
      const hasSecret = clientSecret.length > 0 || (hasExistingClientSecret && !originChanged)
      if (grantType === 'client_credentials' && !hasSecret) {
        setError(t('addConnector.error.clientSecret'))
        return
      }
      oauth = {
        grantType,
        clientId: trimmedClientId,
        ...(clientSecret.length > 0 ? { clientSecret } : {}),
        preserveClientSecret: !originChanged && hasExistingClientSecret && clientSecret.length === 0,
        ...(scopes.length > 0 ? { scopes } : {}),
        ...(forwardHeaders ? { forwardHeaders: true } : {}),
      }
    }

    setBusy(true)
    setError(null)
    try {
      const res = await connection.rpc.call('/api', 'mcp-apps/servers/upsert', {
        name: effectiveSlug,
        displayName: displayNameInput.trim(),
        transport: activeTransport,
        url: trimmedUrl,
        headers: headers ?? {},
        ...(preserveHeaderKeys.length > 0 ? { preserveHeaderKeys } : {}),
        oauth,
        ...(parsedTimeout !== undefined ? { toolCallTimeoutMs: parsedTimeout } : {}),
        allowAppToolCalls,
        allowAppMessages,
        elicitation,
        enableTasks,
        ...(parsedMaxRetries !== undefined
          ? { reconnectOptions: { ...(initialConfig?.reconnectOptions ?? {}), maxRetries: parsedMaxRetries } }
          : {}),
      })
      if (!res.ok) {
        setError(res.error.message)
        return
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const handleContinueStep1 = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidServerSlug(effectiveSlug)) {
      setError(t('addConnector.error.name'))
      return
    }
    const trimmedUrl = urlInput.trim()
    if (!trimmedUrl) {
      setError(t('addConnector.error.url'))
      return
    }

    setBusy(true)
    setError(null)
    setProbeError(null)
    try {
      const res = await connection.rpc.call('/api', 'mcp-apps/servers/probe', { url: trimmedUrl })
      if (!res.ok) {
        setError(res.error.message)
        return
      }
      const probe = (res.value ?? {}) as ProbeResult
      setHasExternalUrl(probe.hasExternalUrl !== false)
      const detectedTransport = probe.transport ?? 'streamable-http'
      setTransport(detectedTransport)

      if (probe.ok && probe.auth === 'none') {
        setBusy(false)
        await submitUpsert({ transport: detectedTransport, authMode: 'none' })
        return
      }
      if (probe.ok && probe.auth === 'oauth-dcr' && probe.hasExternalUrl) {
        setBusy(false)
        await submitUpsert({ transport: detectedTransport, authMode: 'oauth-dcr' })
        return
      }

      if (probe.ok) {
        setAuthMode(probe.auth)
      } else {
        setAuthMode('none')
        setProbeError(probe.error ?? t('addConnector.probeFailed'))
      }
      setStep('configure')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const addHeaderRow = () => {
    setHeaderEntries(prev => [...prev, { id: nextHeaderId, key: '', value: '', isMaskedSecret: false }])
    setNextHeaderId(n => n + 1)
  }

  const removeHeaderRow = (id: number) => {
    setHeaderEntries(prev => prev.filter(item => item.id !== id))
  }

  return (
    <div
      style={BACKDROP_STYLE}
      data-mcp-apps-connector-modal
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dsh-mcp-connector-modal-title"
        style={{ ...DIALOG_STYLE, ...surface }}
      >
        <style>{MODAL_STYLE_CSS}</style>
        <div style={HEADER_STYLE}>
          <h2 id="dsh-mcp-connector-modal-title" style={TITLE_STYLE}>
            {isEdit ? t('addConnector.edit', { name: initialConfig?.displayName || t('connectors.unnamed') }) : t('addConnector.add')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={t('addConnector.close')}
            className="mcpModalSecondary"
            style={CLOSE_BUTTON_STYLE}
          >
            ✕
          </button>
        </div>

        {step === 'url' ? (
          <form onSubmit={handleContinueStep1} style={BODY_STYLE}>
            <div style={FIELD_STYLE}>
              <label htmlFor="dsh-mcp-connector-name" style={LABEL_STYLE}>{t('addConnector.name')}</label>
              <input
                id="dsh-mcp-connector-name"
                type="text"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                placeholder={t('addConnector.namePlaceholder')}
                autoFocus
                disabled={busy}
                className="mcpModalControl"
                style={INPUT_STYLE}
              />
              {nameInput.trim() && effectiveSlug !== nameInput.trim() ? (
                <div style={HINT_STYLE} data-mcp-apps-slug-preview>
                  ID: <code>{effectiveSlug || '—'}</code>
                </div>
              ) : (
                <div style={HINT_STYLE}>{t('addConnector.nameHint')}</div>
              )}
            </div>

            <div style={FIELD_STYLE}>
              <label htmlFor="dsh-mcp-connector-url" style={LABEL_STYLE}>{t('addConnector.url')}</label>
              <input
                id="dsh-mcp-connector-url"
                type="text"
                inputMode="url"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                placeholder={t('addConnector.urlPlaceholder')}
                disabled={busy}
                className="mcpModalControl"
                style={INPUT_STYLE}
              />
              <div style={HINT_STYLE}>{t('addConnector.urlHint')}</div>
            </div>

            {error ? (
              <div style={ERROR_BOX_STYLE} role="alert">{error}</div>
            ) : null}

            <div style={FOOTER_STYLE}>
              <button type="button" onClick={onClose} disabled={busy} className="mcpModalSecondary" style={SECONDARY_BTN_STYLE}>
                {t('addConnector.cancel')}
              </button>
              <button
                type="submit"
                disabled={busy || !nameInput.trim() || !urlInput.trim()}
                className="mcpModalPrimary"
                style={PRIMARY_BTN_STYLE}
              >
                {busy ? t('addConnector.checking') : t('addConnector.continue')}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={e => {
              e.preventDefault()
              void submitUpsert()
            }}
            style={BODY_STYLE}
          >
            {probeError ? (
              <div style={INFO_BOX_STYLE} role="status">{probeError}</div>
            ) : null}

            {isEdit ? (
              <div style={FIELD_STYLE}>
                <label htmlFor="dsh-mcp-connector-name-edit" style={LABEL_STYLE}>{t('addConnector.name')}</label>
                <input
                  id="dsh-mcp-connector-name-edit"
                  type="text"
                  value={displayNameInput}
                  onChange={e => setDisplayNameInput(e.target.value)}
                  placeholder={t('addConnector.displayNamePlaceholder')}
                  maxLength={MAX_SERVER_DISPLAY_NAME_LENGTH}
                  disabled={busy}
                  className="mcpModalControl"
                  style={INPUT_STYLE}
                />
                <div style={HINT_STYLE}>{t('addConnector.displayNameHint')}</div>
              </div>
            ) : (
              <div style={FIELD_STYLE}>
                <label htmlFor="dsh-mcp-connector-name-edit" style={LABEL_STYLE}>{t('addConnector.name')}</label>
                <input
                  id="dsh-mcp-connector-name-edit"
                  type="text"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  disabled={busy}
                  style={INPUT_STYLE}
                />
              </div>
            )}

            <div style={FIELD_STYLE}>
              <label htmlFor="dsh-mcp-connector-url-edit" style={LABEL_STYLE}>{t('addConnector.url')}</label>
              <input
                id="dsh-mcp-connector-url-edit"
                type="text"
                inputMode="url"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                disabled={busy}
                className="mcpModalControl"
                style={INPUT_STYLE}
              />
              {originChanged ? (
                <div style={WARNING_TEXT_STYLE} data-mcp-apps-origin-warning>
                  {t('addConnector.originChanged')}
                </div>
              ) : null}
            </div>

            <div style={FIELD_STYLE}>
              <label htmlFor="dsh-mcp-connector-auth" style={LABEL_STYLE}>{t('addConnector.authentication')}</label>
              <select
                id="dsh-mcp-connector-auth"
                value={authMode}
                onChange={e => setAuthMode(e.target.value as AuthMode)}
                disabled={busy}
                style={{ ...selectStyle, ...selectPopupStyle }}
              >
                <option value="none">{t('addConnector.auth.none')}</option>
                <option value="header">{t('addConnector.auth.header')}</option>
                <option value="oauth-dcr">{t('addConnector.auth.oauthDcr')}</option>
                <option value="oauth-static">{t('addConnector.auth.oauthStatic')}</option>
                <option value="oauth-m2m">{t('addConnector.auth.oauthM2m')}</option>
              </select>
            </div>

            {authMode !== 'none' ? (
              <div style={FIELD_STYLE} data-mcp-apps-header-editor>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={LABEL_STYLE}>
                    {authMode === 'header' ? t('addConnector.headers.label') : t('addConnector.headers.labelOauth')}
                  </span>
                  <button type="button" onClick={addHeaderRow} disabled={busy} style={LINK_BTN_STYLE}>
                    {t('addConnector.headers.add')}
                  </button>
                </div>
                {headerEntries.map(entry => {
                  const revealed = revealedHeaderIds.has(entry.id)
                  return (
                  <div key={entry.id} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <input
                      type="text"
                      value={entry.key}
                      onChange={e => {
                        const val = e.target.value
                        setHeaderEntries(prev => prev.map(item => item.id === entry.id ? { ...item, key: val } : item))
                      }}
                      placeholder={t('addConnector.headers.namePlaceholder')}
                      aria-label={t('addConnector.headers.name')}
                      disabled={busy}
                      style={{ ...INPUT_STYLE, flex: '1 1 32%' }}
                    />
                    <input
                      type={revealed ? 'text' : 'password'}
                      value={entry.value}
                      onChange={e => {
                        const val = e.target.value
                        setHeaderEntries(prev => prev.map(item => item.id === entry.id ? { ...item, value: val } : item))
                      }}
                      placeholder={entry.isMaskedSecret && !originChanged ? t('addConnector.headers.masked') : t('addConnector.headers.valuePlaceholder')}
                      aria-label={t('addConnector.headers.value')}
                      disabled={busy}
                      style={{ ...INPUT_STYLE, flex: '1 1 44%' }}
                    />
                    <button
                      type="button"
                      onClick={() => setRevealedHeaderIds(prev => {
                        const next = new Set(prev)
                        if (next.has(entry.id)) next.delete(entry.id)
                        else next.add(entry.id)
                        return next
                      })}
                      disabled={busy}
                      aria-label={t(revealed ? 'addConnector.headers.hideValue' : 'addConnector.headers.showValue', { name: entry.key || String(entry.id) })}
                      aria-pressed={revealed}
                      title={t(revealed ? 'addConnector.headers.hideValue' : 'addConnector.headers.showValue', { name: entry.key || String(entry.id) })}
                      style={ICON_BTN_STYLE}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {revealed ? (
                          <>
                            <path d="M2 12c1-3 5-7 10-7s9 4 10 7c-1 3-5 7-10 7s-9-4-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </>
                        ) : (
                          <>
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                            <path d="M9.9 5.2A10.4 10.4 0 0 1 12 5c5 0 9 4 10 7a11.7 11.7 0 0 1-3.2 4.3" />
                            <path d="M6.2 6.2A11.8 11.8 0 0 0 2 12c1 3 5 7 10 7 1.5 0 2.9-.3 4.1-.8" />
                          </>
                        )}
                      </svg>
                    </button>
                    {headerEntries.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeHeaderRow(entry.id)}
                        disabled={busy}
                        aria-label={t('addConnector.headers.remove', { name: entry.key || entry.id })}
                        style={ICON_BTN_STYLE}
                      >
                        ✕
                      </button>
                    ) : null}
                  </div>
                  )
                })}
              </div>
            ) : null}

            {authMode === 'oauth-dcr' || authMode === 'oauth-static' || authMode === 'oauth-m2m' ? (
              <label
                style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, cursor: 'pointer' }}
                data-mcp-apps-forward-headers
              >
                <input
                  type="checkbox"
                  checked={forwardHeaders}
                  onChange={e => setForwardHeaders(e.target.checked)}
                  disabled={busy}
                  style={{ marginTop: 2 }}
                />
                <span>{t('addConnector.forward')}</span>
              </label>
            ) : null}

            {authMode === 'oauth-static' || authMode === 'oauth-m2m' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={FIELD_STYLE}>
                  <label htmlFor="dsh-mcp-oauth-client-id" style={LABEL_STYLE}>{t('addConnector.clientId')}</label>
                  <input
                    id="dsh-mcp-oauth-client-id"
                    type="text"
                    value={clientId}
                    onChange={e => setClientId(e.target.value)}
                    disabled={busy}
                    style={{ ...selectStyle, ...selectPopupStyle }}
                  />
                </div>
                <div style={FIELD_STYLE}>
                  <label htmlFor="dsh-mcp-oauth-client-secret" style={LABEL_STYLE}>
                    {t('addConnector.clientSecret')}{authMode === 'oauth-static' ? t('addConnector.optional') : ''}
                  </label>
                  <input
                    id="dsh-mcp-oauth-client-secret"
                    type="password"
                    value={clientSecret}
                    onChange={e => setClientSecret(e.target.value)}
                    placeholder={hasExistingClientSecret && !originChanged ? '•••••••• (unchanged)' : ''}
                    disabled={busy}
                    style={INPUT_STYLE}
                  />
                </div>
                <div style={FIELD_STYLE}>
                  <label htmlFor="dsh-mcp-oauth-scopes" style={LABEL_STYLE}>{t('addConnector.scopes')}</label>
                  <input
                    id="dsh-mcp-oauth-scopes"
                    type="text"
                    value={scopesInput}
                    onChange={e => setScopesInput(e.target.value)}
                    placeholder={t('addConnector.scopesPlaceholder')}
                    disabled={busy}
                    style={INPUT_STYLE}
                  />
                </div>
              </div>
            ) : null}

            <div>
              <button
                type="button"
                onClick={() => setAdvancedOpen(v => !v)}
                aria-expanded={advancedOpen}
                style={ADVANCED_TOGGLE_STYLE}
              >
                <span>{advancedOpen ? '▾' : '▸'} {t('addConnector.advanced')}</span>
              </button>
              {advancedOpen ? (
                <div style={ADVANCED_PANEL_STYLE} data-mcp-apps-advanced-panel>
                  <div style={FIELD_STYLE}>
                    <label htmlFor="dsh-mcp-connector-transport" style={LABEL_STYLE}>{t('addConnector.transport')}</label>
                    <select
                      id="dsh-mcp-connector-transport"
                      value={transport}
                      onChange={e => setTransport(e.target.value as 'streamable-http' | 'sse')}
                      disabled={busy}
                      style={{ ...selectStyle, ...selectPopupStyle }}
                    >
                      <option value="streamable-http">{t('addConnector.transport.streamable')}</option>
                      <option value="sse">{t('addConnector.transport.sse')}</option>
                    </select>
                  </div>
                  <div style={FIELD_STYLE}>
                    <label htmlFor="dsh-mcp-connector-timeout" style={LABEL_STYLE}>{t('addConnector.timeout')}</label>
                    <input
                      id="dsh-mcp-connector-timeout"
                      type="number"
                      min={1}
                      value={timeoutInput}
                      onChange={e => setTimeoutInput(e.target.value)}
                      placeholder={t('addConnector.timeoutPlaceholder')}
                      disabled={busy}
                      className="mcpModalControl"
                      style={INPUT_STYLE}
                    />
                  </div>
                  <div style={FIELD_STYLE}>
                    <label htmlFor="dsh-mcp-connector-app-calls" style={LABEL_STYLE}>{t('addConnector.appCalls')}</label>
                    <select
                      id="dsh-mcp-connector-app-calls"
                      value={allowAppToolCalls}
                      onChange={e => setAllowAppToolCalls(e.target.value as 'deny' | 'approve' | 'allow')}
                      disabled={busy}
                      style={{ ...selectStyle, ...selectPopupStyle }}
                    >
                      <option value="deny">{t('addConnector.appCalls.deny')}</option>
                      <option value="approve">{t('addConnector.appCalls.approve')}</option>
                      <option value="allow">{t('addConnector.appCalls.allow')}</option>
                    </select>
                  </div>
                  <div style={FIELD_STYLE}>
                    <label htmlFor="dsh-mcp-connector-app-messages" style={LABEL_STYLE}>{t('addConnector.appMessages')}</label>
                    <select
                      id="dsh-mcp-connector-app-messages"
                      value={allowAppMessages}
                      onChange={e => setAllowAppMessages(e.target.value as 'deny' | 'approve' | 'allow')}
                      disabled={busy}
                      style={{ ...selectStyle, ...selectPopupStyle }}
                    >
                      <option value="approve">{t('addConnector.appMessages.approve')}</option>
                      <option value="allow">{t('addConnector.appMessages.allow')}</option>
                      <option value="deny">{t('addConnector.appCalls.deny')}</option>
                    </select>
                  </div>
                  <div style={FIELD_STYLE}>
                    <label htmlFor="dsh-mcp-connector-elicitation" style={LABEL_STYLE}>{t('addConnector.elicitation')}</label>
                    <select
                      id="dsh-mcp-connector-elicitation"
                      value={elicitation}
                      onChange={e => setElicitation(e.target.value as 'deny' | 'form')}
                      disabled={busy}
                      style={{ ...selectStyle, ...selectPopupStyle }}
                    >
                      <option value="form">{t('addConnector.elicitation.form')}</option>
                      <option value="deny">{t('addConnector.appCalls.deny')}</option>
                    </select>
                  </div>
                  <div style={FIELD_STYLE}>
                    <label htmlFor="dsh-mcp-connector-max-retries" style={LABEL_STYLE}>{t('addConnector.retries')}</label>
                    <input
                      id="dsh-mcp-connector-max-retries"
                      type="number"
                      min={0}
                      value={maxRetriesInput}
                      onChange={e => setMaxRetriesInput(e.target.value)}
                      placeholder={t('addConnector.retriesPlaceholder')}
                      disabled={busy}
                      className="mcpModalControl"
                      style={INPUT_STYLE}
                    />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={enableTasks}
                      onChange={e => setEnableTasks(e.target.checked)}
                      disabled={busy}
                    />
                    <span>{t('addConnector.enableTasks')}</span>
                  </label>
                </div>
              ) : null}
            </div>

            {error ? (
              <div style={ERROR_BOX_STYLE} role="alert">{error}</div>
            ) : null}

            <div style={FOOTER_STYLE}>
              {!isEdit ? (
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setStep('url')
                  }}
                  disabled={busy}
                  style={{ ...SECONDARY_BTN_STYLE, marginRight: 'auto' }}
                >
                  {t('addConnector.back')}
                </button>
              ) : null}
              <button type="button" onClick={onClose} disabled={busy} style={SECONDARY_BTN_STYLE}>
                {t('addConnector.cancel')}
              </button>
              <button type="submit" disabled={busy} style={PRIMARY_BTN_STYLE}>
                {busy ? t('addConnector.saving') : isEdit ? t('addConnector.save') : t('addConnector.submitAdd')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

const MODAL_STYLE_CSS = `
.mcpModalControl:focus-visible,
.mcpModalPrimary:focus-visible,
.mcpModalSecondary:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, #2563eb);
  outline-offset: 1px;
}
.mcpModalPrimary:hover:not(:disabled) {
  filter: brightness(0.95);
}
.mcpModalSecondary:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.mcpModalPrimary:disabled,
.mcpModalSecondary:disabled,
.mcpModalControl:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
/* The native popup list is painted from the select's background; without an
   explicit colour it falls back to white in the dark theme. */
[data-mcp-apps-connector-modal] select option {
  background-color: var(--mcp-apps-popup-bg, var(--dsw-alias-bg-elevated, Canvas));
  color: var(--mcp-apps-popup-fg, var(--dsw-alias-label-primary, CanvasText));
}
`

const BACKDROP_STYLE: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0, 0, 0, 0.45)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 16,
  zIndex: 9999,
}

const DIALOG_STYLE: React.CSSProperties = {
  width: '100%',
  maxWidth: 460,
  maxHeight: '90vh',
  overflowY: 'auto',
  borderRadius: 'var(--dsw-radius-lg, 14px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))',
  background: 'var(--dsw-alias-bg-elevated, Canvas)',
  color: 'var(--dsw-alias-label-primary, CanvasText)',
  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.2)',
  padding: 20,
  fontSize: 13,
}

const HEADER_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 14,
}

const TITLE_STYLE: React.CSSProperties = {
  margin: 0,
  fontSize: 16,
  fontWeight: 600,
}

const CLOSE_BUTTON_STYLE: React.CSSProperties = {
  border: 'none',
  background: 'transparent',
  color: 'var(--dsw-alias-label-secondary, #6b7280)',
  cursor: 'pointer',
  fontSize: 14,
  padding: '4px 6px',
  borderRadius: 6,
}

const BODY_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
}

const FIELD_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
}

const LABEL_STYLE: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: 'var(--dsw-alias-label-secondary, #374151)',
}

const INPUT_STYLE: React.CSSProperties = {
  font: 'inherit',
  fontSize: 13,
  padding: '7px 10px',
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))',
  background: 'transparent',
  color: 'inherit',
  width: '100%',
  boxSizing: 'border-box',
}

// A select paints its popup list from its own background, so it cannot be
// transparent like the text inputs; `option` colours live in MODAL_STYLE_CSS.
const SELECT_STYLE: React.CSSProperties = {
  ...INPUT_STYLE,
  background: 'var(--dsw-alias-bg-elevated, Canvas)',
  color: 'var(--dsw-alias-label-primary, CanvasText)',
}

const HINT_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-label-tertiary, #6b7280)',
}

const INFO_BOX_STYLE: React.CSSProperties = {
  fontSize: 12,
  lineHeight: 1.45,
  padding: '8px 10px',
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  background: 'color-mix(in srgb, currentColor 5%, transparent)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))',
}

const ERROR_BOX_STYLE: React.CSSProperties = {
  fontSize: 12,
  padding: '8px 10px',
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  background: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #b42318) 10%, transparent)',
  color: 'var(--dsw-alias-state-error-primary, #b42318)',
}

const WARNING_TEXT_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-state-warning-primary, #b54708)',
}

const ADVANCED_TOGGLE_STYLE: React.CSSProperties = {
  border: 'none',
  background: 'transparent',
  color: 'var(--dsw-alias-label-secondary, #4b5563)',
  cursor: 'pointer',
  font: 'inherit',
  fontSize: 12,
  fontWeight: 600,
  padding: '2px 0',
}

const ADVANCED_PANEL_STYLE: React.CSSProperties = {
  marginTop: 8,
  padding: 10,
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
}

const FOOTER_STYLE: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
  marginTop: 6,
}

const SECONDARY_BTN_STYLE: React.CSSProperties = {
  font: 'inherit',
  fontSize: 12,
  fontWeight: 600,
  padding: '6px 12px',
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
}

const PRIMARY_BTN_STYLE: React.CSSProperties = {
  font: 'inherit',
  fontSize: 12,
  fontWeight: 600,
  padding: '6px 14px',
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  border: '1px solid transparent',
  background: 'var(--dsw-alias-state-info-primary, #2563eb)',
  color: '#ffffff',
  cursor: 'pointer',
}

const LINK_BTN_STYLE: React.CSSProperties = {
  border: 'none',
  background: 'transparent',
  color: 'var(--dsw-alias-state-info-primary, #2563eb)',
  cursor: 'pointer',
  fontSize: 11,
  fontWeight: 600,
  padding: 0,
}

const ICON_BTN_STYLE: React.CSSProperties = {
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))',
  background: 'transparent',
  color: 'inherit',
  borderRadius: 6,
  padding: '4px 7px',
  cursor: 'pointer',
  fontSize: 11,
}
