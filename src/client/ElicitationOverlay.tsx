import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { ClientConnectionRpc } from './McpAppToolView'
import { useTranslate } from './i18n'

export type ElicitationMode = 'form' | 'url'
export type ElicitationAction = 'accept' | 'decline' | 'cancel'

export type ElicitationValue = string | number | boolean | string[]

export interface ElicitationPropertySchema {
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'array'
  title?: string
  description?: string
  enum?: string[]
  enumNames?: string[]
  oneOf?: { const: string; title: string }[]
  anyOf?: { const: string; title: string }[]
  items?: { type?: 'string'; enum?: string[]; anyOf?: { const: string; title: string }[] }
  minLength?: number
  maxLength?: number
  minimum?: number
  maximum?: number
  minItems?: number
  maxItems?: number
  format?: 'email' | 'uri' | 'date' | 'date-time'
  default?: string | number | boolean | string[]
}

export interface ElicitationFormSchema {
  type?: 'object'
  properties: Record<string, ElicitationPropertySchema>
  required?: string[]
}

export interface PendingElicitation {
  requestId: string
  serverName: string
  mode: ElicitationMode
  message: string
  createdAt: number
  expiresAt: number
  requestedSchema?: ElicitationFormSchema
  url?: string
  origin?: string
  host?: string
  elicitationId?: string
  outOfBand?: boolean
}

export interface ElicitationOverlayProps {
  connection: ClientConnectionRpc
  /** Fires on `elicitation/changed` and `connection/reset` so the overlay refreshes immediately; optional for tests. */
  on?: (event: string, listener: (...args: unknown[]) => void) => () => void
  /** Fallback poll for hosts that cannot push `elicitation/changed` into the browser. */
  pollIntervalMs?: number
}

const DEFAULT_POLL_INTERVAL_MS = 2000

/** Mirrors the host's schema bounds (`MAX_FORM_PROPERTIES` in `elicitation-store.ts`). */
const MAX_CLIENT_PROPERTIES = 64

const FORBIDDEN_PROPERTY_NAMES = new Set(['__proto__', 'constructor', 'prototype'])

function isUsablePropertyName(name: string): boolean {
  return name.length > 0 && !FORBIDDEN_PROPERTY_NAMES.has(name)
}

/**
 * Rebuilds the server-supplied schema defensively on the client too: the host
 * already sanitizes it, but this must not crash (or pollute an object) if it
 * ever receives a property name or option entry it does not expect.
 */
function sanitizeClientSchema(value: unknown): ElicitationFormSchema | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const raw = value as { properties?: unknown; required?: unknown }
  if (!raw.properties || typeof raw.properties !== 'object' || Array.isArray(raw.properties)) return undefined

  const properties: Record<string, ElicitationPropertySchema> = Object.create(null) as Record<string, ElicitationPropertySchema>
  for (const [name, property] of Object.entries(raw.properties as Record<string, unknown>).slice(0, MAX_CLIENT_PROPERTIES)) {
    if (!isUsablePropertyName(name)) continue
    if (!property || typeof property !== 'object' || Array.isArray(property)) continue
    properties[name] = property as ElicitationPropertySchema
  }
  if (Object.keys(properties).length === 0) return undefined

  const required = Array.isArray(raw.required)
    ? raw.required.filter((name): name is string => typeof name === 'string' && Object.hasOwn(properties, name))
    : undefined

  return { type: 'object', properties, required }
}

function parsePendingElicitation(value: unknown): PendingElicitation | null {
  if (typeof value !== 'object' || value === null) return null
  const item = value as Record<string, unknown>
  if (
    typeof item.requestId !== 'string' ||
    typeof item.serverName !== 'string' ||
    (item.mode !== 'form' && item.mode !== 'url') ||
    typeof item.message !== 'string'
  ) {
    return null
  }
  const requestedSchema = item.requestedSchema
  return {
    requestId: item.requestId,
    serverName: item.serverName,
    mode: item.mode,
    message: item.message,
    createdAt: typeof item.createdAt === 'number' ? item.createdAt : 0,
    expiresAt: typeof item.expiresAt === 'number' ? item.expiresAt : 0,
    requestedSchema: item.mode === 'form' ? sanitizeClientSchema(requestedSchema) : undefined,
    url: typeof item.url === 'string' ? item.url : undefined,
    origin: typeof item.origin === 'string' ? item.origin : undefined,
    host: typeof item.host === 'string' ? item.host : undefined,
    elicitationId: typeof item.elicitationId === 'string' ? item.elicitationId : undefined,
    outOfBand: item.outOfBand === true,
  }
}

function optionsFor(property: ElicitationPropertySchema): { value: string; label: string }[] | undefined {
  if (Array.isArray(property.enum)) {
    const options: { value: string; label: string }[] = []
    property.enum.forEach((value, index) => {
      if (typeof value !== 'string') return
      const label = property.enumNames?.[index]
      options.push({ value, label: typeof label === 'string' && label ? label : value })
    })
    if (options.length > 0) return options
  }
  return optionObjects(property.oneOf) ?? optionObjects(property.anyOf)
}

/** `oneOf`/`anyOf` entries are only usable when they are an object with a string `const`. */
function optionObjects(list: unknown): { value: string; label: string }[] | undefined {
  if (!Array.isArray(list)) return undefined
  const options: { value: string; label: string }[] = []
  for (const option of list) {
    if (!option || typeof option !== 'object' || Array.isArray(option)) continue
    const value = (option as { const?: unknown }).const
    if (typeof value !== 'string') continue
    const title = (option as { title?: unknown }).title
    options.push({ value, label: typeof title === 'string' && title ? title : value })
  }
  return options.length > 0 ? options : undefined
}

function itemOptionsFor(property: ElicitationPropertySchema): { value: string; label: string }[] | undefined {
  const items = property.items
  if (!items || typeof items !== 'object') return undefined
  if (Array.isArray(items.enum)) {
    const values = items.enum.filter((value): value is string => typeof value === 'string')
    return values.length > 0 ? values.map(value => ({ value, label: value })) : undefined
  }
  return optionObjects(items.anyOf)
}

/** Seeds form state from each field's `default`, with input-friendly raw strings for numeric fields. */
export function initialFormValues(schema: ElicitationFormSchema | undefined): Record<string, unknown> {
  // Null prototype: a server-supplied `__proto__` key must never reach an
  // object's prototype through bracket assignment.
  const values: Record<string, unknown> = Object.create(null) as Record<string, unknown>
  for (const [name, property] of Object.entries(schema?.properties ?? {})) {
    if (!isUsablePropertyName(name) || !property || typeof property !== 'object') continue
    if (property.default !== undefined) {
      values[name] = property.type === 'number' || property.type === 'integer'
        ? String(property.default)
        : property.default
      continue
    }
    if (property.type === 'boolean') values[name] = false
    else if (property.type === 'array') values[name] = []
    else values[name] = ''
  }
  return values
}

/**
 * Turns raw form state into `ElicitResult.content`. Returns an error message
 * instead when a required field is empty or a numeric field is not a number;
 * the host re-validates the result against the server's schema either way.
 */
export function buildFormContent(
  schema: ElicitationFormSchema,
  values: Record<string, unknown>
): { ok: true; content: Record<string, ElicitationValue> } | { ok: false; reason: string } {
  const required = new Set(schema.required ?? [])
  const content: Record<string, ElicitationValue> = Object.create(null) as Record<string, ElicitationValue>

  for (const [name, property] of Object.entries(schema.properties)) {
    if (!isUsablePropertyName(name) || !property || typeof property !== 'object') continue
    const stored = Object.hasOwn(values, name) ? values[name] : undefined
    // `"   "` is an empty answer, not the number 0.
    const raw = typeof stored === 'string' ? stored.trim() : stored
    const label = property.title || name
    const isEmpty = raw === undefined || raw === '' || (Array.isArray(raw) && raw.length === 0)

    if (isEmpty) {
      if (required.has(name)) return { ok: false, reason: `"${label}" is required` }
      continue
    }

    switch (property.type) {
      case 'number':
      case 'integer': {
        const parsed = typeof raw === 'number' ? raw : Number(raw)
        if (!Number.isFinite(parsed)) return { ok: false, reason: `"${label}" must be a number` }
        content[name] = parsed
        break
      }
      case 'boolean':
        content[name] = raw === true
        break
      case 'array':
        content[name] = Array.isArray(raw) ? raw.map(String) : [String(raw)]
        break
      default: {
        // `<input type="datetime-local">` yields `YYYY-MM-DDTHH:mm`, which is
        // not RFC 3339; the host validates that format, so normalize here.
        if (property.format === 'date-time' && typeof raw === 'string') {
          const parsed = new Date(raw)
          content[name] = Number.isNaN(parsed.getTime()) ? raw : parsed.toISOString()
          break
        }
        content[name] = String(raw)
        break
      }
    }
  }

  return { ok: true, content }
}

/**
 * Host-wide elicitation prompt for MCP `elicitation/create` requests in
 * `form` and `url` mode, plus the URL elicitations carried by a
 * `UrlElicitationRequired` tool error. Mounted in the shell overlay so it
 * appears regardless of which tool call (or no tool call at all) triggered
 * the request.
 *
 * Renders nothing while there is nothing to answer, and only ever shows the
 * oldest outstanding request so a server cannot bury the human in prompts.
 */
export function ElicitationOverlay({ connection, on, pollIntervalMs = DEFAULT_POLL_INTERVAL_MS }: ElicitationOverlayProps) {
  const t = useTranslate()
  const [pending, setPending] = useState<PendingElicitation[]>([])
  const [values, setValues] = useState<Record<string, unknown>>(() => Object.create(null) as Record<string, unknown>)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [urlOpened, setUrlOpened] = useState(false)
  const firstControlRef = useRef<HTMLInputElement | HTMLSelectElement | HTMLButtonElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  /** Monotonic counters: out-of-order or pre-answer list responses must not overwrite newer state. */
  const refreshSeqRef = useRef(0)
  const lastAppliedSeqRef = useRef(0)
  const mutationSeqRef = useRef(0)

  const refresh = useCallback(async () => {
    const startedAt = refreshSeqRef.current + 1
    refreshSeqRef.current = startedAt
    try {
      const res = await connection.rpc.call('/api', 'mcp-apps/elicitation/list', null)
      // Discard a response that started before a newer applied snapshot or
      // raced a respond()/settle: the host list it reflects is stale or
      // still contains the request the human just answered.
      if (startedAt <= lastAppliedSeqRef.current || startedAt <= mutationSeqRef.current) return
      if (!res.ok) return
      if (!Array.isArray(res.value)) return
      lastAppliedSeqRef.current = startedAt
      setPending(res.value.map(parsePendingElicitation).filter((item): item is PendingElicitation => item !== null))
    } catch {
      // A poll failure (e.g. host not ready yet) must stay silent: the next one retries.
    }
  }, [connection])

  useEffect(() => {
    let active = true

    const tick = () => {
      if (active) void refresh()
    }
    tick()
    const interval = setInterval(tick, pollIntervalMs)

    let unlistenChanged: (() => void) | undefined
    let unlistenReset: (() => void) | undefined
    if (typeof on === 'function') {
      unlistenChanged = on('elicitation/changed', tick)
      unlistenReset = on('connection/reset', tick)
    }

    return () => {
      active = false
      clearInterval(interval)
      unlistenChanged?.()
      unlistenReset?.()
    }
  }, [refresh, on, pollIntervalMs])

  const current = pending[0]
  const currentRequestId = current?.requestId
  const currentSchema = current?.requestedSchema

  // The poll returns a fresh schema object every time, so the reset effect
  // keys on the request id alone (otherwise in-progress typing is wiped every
  // poll interval). The schema is read through a ref to keep it current.
  const currentSchemaRef = useRef(currentSchema)
  currentSchemaRef.current = currentSchema

  useEffect(() => {
    setValues(initialFormValues(currentSchemaRef.current))
    setError(null)
    setUrlOpened(false)
  }, [currentRequestId])

  useEffect(() => {
    if (!current) return
    // URL mode has no form control to focus, and auto-focusing "Open link"
    // would let a stray Enter open the tab; focus the dialog itself so Escape
    // still reaches its key handler.
    if (current.mode === 'url') dialogRef.current?.focus()
    else firstControlRef.current?.focus()
  }, [currentRequestId])

  const respond = async (action: ElicitationAction, content?: Record<string, ElicitationValue>) => {
    if (!current || submitting) return
    // Recorded before the round-trip so any list refresh already in flight is
    // discarded rather than re-inserting the request being answered.
    mutationSeqRef.current = refreshSeqRef.current
    setSubmitting(true)
    setError(null)
    try {
      const res = await connection.rpc.call('/api', 'mcp-apps/elicitation/respond', {
        requestId: current.requestId,
        action,
        ...(content ? { content } : {}),
      })
      if (!res.ok) {
        // A request the host already settled (e.g. by a
        // `notifications/elicitation/complete` that removed it while this
        // dialog was still on screen) is not an error: just drop it locally.
        if (/unknown or expired elicitation request/i.test(res.error.message)) {
          mutationSeqRef.current = refreshSeqRef.current
          setPending(prev => prev.filter(item => item.requestId !== current.requestId))
          return
        }
        setError(res.error.message)
        return
      }
      mutationSeqRef.current = refreshSeqRef.current
      setPending(prev => prev.filter(item => item.requestId !== current.requestId))
      void refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = () => {
    if (!current || !current.requestedSchema) return
    const built = buildFormContent(current.requestedSchema, values)
    if (!built.ok) {
      setError(built.reason)
      return
    }
    void respond('accept', built.content)
  }

  const handleOpenUrl = () => {
    if (!current) return
    if (current.url) {
      window.open(current.url, '_blank', 'noopener,noreferrer')
    }
    if (current.outOfBand) {
      // A `UrlElicitationRequired` (-32042) flow is only known to be finished
      // once the server says so. Accepting now would retry the tool call
      // before the human has completed the browser step, so keep the dialog
      // open and let them confirm with "I've finished".
      setUrlOpened(true)
      return
    }
    void respond('accept')
  }

  if (!current) return null

  const primaryLabel = current.mode === 'url'
    ? current.outOfBand
      ? (urlOpened ? t('elicitation.finished') : t('elicitation.openLink'))
      : t('elicitation.openLinkContinue')
    : t('elicitation.submit')

  return (
    <div style={OVERLAY_STYLE} data-mcp-apps-elicitation={current.requestId}>
      <style>{STYLE_CSS}</style>
      <div
        role="dialog"
        aria-labelledby="dsh-mcp-elicitation-title"
        style={CARD_STYLE}
        tabIndex={-1}
        ref={node => { dialogRef.current = node }}
        onKeyDown={event => {
          if (event.key === 'Escape' && !submitting) {
            event.preventDefault()
            void respond('cancel')
          }
        }}
      >
        <div style={HEADER_STYLE}>
          <span style={SERVER_BADGE_STYLE} data-elicitation-server={current.serverName}>
            {current.serverName}
          </span>
          <span id="dsh-mcp-elicitation-title" style={TITLE_STYLE}>
            {current.mode === 'url' ? t('elicitation.title.url') : t('elicitation.title.form')}
          </span>
          {pending.length > 1 ? (
            <span style={COUNT_STYLE}>
              {t('elicitation.stepOfN', { current: 1, total: pending.length })}
            </span>
          ) : null}
        </div>

        {current.message ? (
          <p style={MESSAGE_STYLE} data-elicitation-message>
            {current.message}
          </p>
        ) : null}

        {current.mode === 'url' ? (
          <div style={URL_PANEL_STYLE} data-elicitation-url-host={current.host ?? ''}>
            <div style={URL_LABEL_STYLE}>{t('elicitation.newTab')}</div>
            <div style={URL_HOST_STYLE}>{current.host ?? current.origin ?? 'unknown host'}</div>
            {current.origin && current.origin !== current.host ? (
              <div style={MUTED_STYLE}>{t('elicitation.origin', { origin: current.origin })}</div>
            ) : null}
            <div style={WARNING_STYLE}>
              Only continue if you recognise this site. Anything you type there is shared with this MCP server.
            </div>
            {current.outOfBand && urlOpened ? (
              <div style={MUTED_STYLE} data-elicitation-url-opened>
                Finish the sign-in in the new tab, then choose “I’ve finished”.
              </div>
            ) : null}
          </div>
        ) : (
          <FormFields
            requestId={current.requestId}
            schema={current.requestedSchema}
            values={values}
            disabled={submitting}
            firstControlRef={firstControlRef}
            onChange={(name, value) => setValues(prev => Object.assign(Object.create(null), prev, { [name]: value }) as Record<string, unknown>)}
            onSubmitEnter={handleSubmit}
          />
        )}

        {error ? (
          <div role="alert" style={ERROR_STYLE} data-elicitation-error>
            {error}
          </div>
        ) : null}

        <div style={FOOTER_STYLE}>
          <button
            type="button"
            style={BUTTON_STYLE}
            disabled={submitting}
            onClick={() => void respond('decline')}
          >
            {t('elicitation.decline')}
          </button>
          <button
            type="button"
            style={BUTTON_STYLE}
            disabled={submitting}
            onClick={() => void respond('cancel')}
          >
            {t('elicitation.cancel')}
          </button>
          <button
            type="button"
            className="mcpElicitationPrimary"
            style={PRIMARY_BUTTON_STYLE}
            disabled={submitting}
            onClick={current.mode === 'url'
              ? (current.outOfBand && urlOpened ? () => void respond('accept') : handleOpenUrl)
              : handleSubmit}
          >
            {submitting ? t('elicitation.sending') : primaryLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

interface FormFieldsProps {
  requestId: string
  schema: ElicitationFormSchema | undefined
  values: Record<string, unknown>
  disabled: boolean
  firstControlRef: React.MutableRefObject<HTMLInputElement | HTMLSelectElement | HTMLButtonElement | null>
  onChange: (name: string, value: unknown) => void
  onSubmitEnter: () => void
}

function FormFields({ requestId, schema, values, disabled, firstControlRef, onChange, onSubmitEnter }: FormFieldsProps) {
  const t = useTranslate()
  const properties = Object.entries(schema?.properties ?? {})
  if (properties.length === 0) {
    return <div style={MUTED_STYLE}>{t('elicitation.confirmation')}</div>
  }

  const required = new Set(schema?.required ?? [])

  return (
    <div style={FORM_STYLE} data-elicitation-form>
      {properties.map(([name, property], index) => {
        const id = `dsh-mcp-elicitation-${requestId}-${index}`
        const fieldValue = Object.hasOwn(values, name) ? values[name] : undefined
        const label = property.title || name
        const labelText = (
          <label htmlFor={id} style={LABEL_STYLE}>
            {label}
            {required.has(name) ? <span style={REQUIRED_STYLE}> *</span> : null}
          </label>
        )
        const description = property.description ? <div style={DESCRIPTION_STYLE}>{property.description}</div> : null
        const firstRef = index === 0

        if (property.type === 'boolean') {
          return (
            <div key={name} style={FIELD_STYLE}>
              <input
                id={id}
                type="checkbox"
                checked={fieldValue === true}
                disabled={disabled}
                ref={firstRef ? node => { firstControlRef.current = node } : undefined}
                onChange={event => onChange(name, event.target.checked)}
              />
              <label htmlFor={id} style={{ ...LABEL_STYLE, marginLeft: 6 }}>
                {label}
                {required.has(name) ? <span style={REQUIRED_STYLE}> *</span> : null}
              </label>
              {description}
            </div>
          )
        }

        if (property.type === 'array') {
          const options = itemOptionsFor(property)
          const selected = Array.isArray(fieldValue) ? (fieldValue as string[]) : []
          if (options) {
            return (
              <fieldset key={name} style={FIELDSET_STYLE} disabled={disabled}>
                <legend style={LABEL_STYLE}>
                  {label}
                  {required.has(name) ? <span style={REQUIRED_STYLE}> *</span> : null}
                </legend>
                {description}
                {options.map((option, optionIndex) => {
                  const optionId = `${id}-${optionIndex}`
                  return (
                    <div key={optionId} style={OPTION_STYLE}>
                      <input
                        id={optionId}
                        type="checkbox"
                        checked={selected.includes(option.value)}
                        ref={firstRef && optionIndex === 0 ? node => { firstControlRef.current = node } : undefined}
                        onChange={event => {
                          const next = event.target.checked
                            ? [...selected, option.value]
                            : selected.filter(value => value !== option.value)
                          onChange(name, next)
                        }}
                      />
                      <label htmlFor={optionId} style={OPTION_LABEL_STYLE}>{option.label}</label>
                    </div>
                  )
                })}
              </fieldset>
            )
          }
        }

        const options = optionsFor(property)
        if (options) {
          return (
            <div key={name} style={FIELD_STYLE}>
              {labelText}
              {description}
              <select
                id={id}
                style={INPUT_STYLE}
                disabled={disabled}
                value={typeof fieldValue === 'string' ? (fieldValue as string) : ''}
                ref={firstRef ? node => { firstControlRef.current = node } : undefined}
                onChange={event => onChange(name, event.target.value)}
              >
                {options.some(option => option.value === fieldValue) ? null : <option value="">{t('elicitation.select')}</option>}
                {options.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          )
        }

        const inputType = property.type === 'number' || property.type === 'integer'
          ? 'number'
          : property.format === 'email'
            ? 'email'
            : property.format === 'uri'
              ? 'url'
              : property.format === 'date'
                ? 'date'
                : property.format === 'date-time'
                  ? 'datetime-local'
                  : 'text'

        return (
          <div key={name} style={FIELD_STYLE}>
            {labelText}
            {description}
            <input
              id={id}
              type={inputType}
              style={INPUT_STYLE}
              disabled={disabled}
              value={fieldValue === undefined ? '' : String(fieldValue)}
              min={property.minimum}
              max={property.maximum}
              step={property.type === 'integer' ? 1 : undefined}
              ref={firstRef ? node => { firstControlRef.current = node } : undefined}
              onChange={event => onChange(name, event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  onSubmitEnter()
                }
              }}
            />
          </div>
        )
      })}
    </div>
  )
}

const STYLE_CSS = `
.mcpElicitationPrimary:hover:not(:disabled) {
  filter: brightness(1.08);
}
.mcpElicitationPrimary:focus-visible,
.mcpElicitationPrimary ~ button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, #2563eb);
  outline-offset: 1px;
}
`

const OVERLAY_STYLE: React.CSSProperties = {
  position: 'fixed',
  right: 16,
  bottom: 16,
  zIndex: 2147483000,
  maxWidth: 'min(420px, calc(100vw - 32px))',
  font: 'inherit',
  color: 'var(--dsw-alias-label-primary, inherit)',
}

const CARD_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  maxHeight: 'min(70vh, 640px)',
  overflow: 'auto',
  padding: 14,
  borderRadius: 'var(--dsw-radius-md, 12px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.16))',
  background: 'var(--dsw-alias-bg-primary, Canvas)',
  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.28)',
  fontSize: 12,
}

const HEADER_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
}

const SERVER_BADGE_STYLE: React.CSSProperties = {
  padding: '2px 8px',
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 600,
  background: 'color-mix(in srgb, currentColor 12%, transparent)',
}

const TITLE_STYLE: React.CSSProperties = {
  fontWeight: 700,
  fontSize: 12,
}

const COUNT_STYLE: React.CSSProperties = {
  marginLeft: 'auto',
  fontSize: 11,
  color: 'var(--dsw-alias-label-tertiary, rgba(0, 0, 0, 0.6))',
}

const MESSAGE_STYLE: React.CSSProperties = {
  margin: 0,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  lineHeight: 1.4,
}

const URL_PANEL_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: 10,
  borderRadius: 'var(--dsw-radius-sm, 8px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))',
  background: 'color-mix(in srgb, currentColor 4%, transparent)',
}

const URL_LABEL_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-label-secondary, rgba(0, 0, 0, 0.7))',
}

const URL_HOST_STYLE: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  wordBreak: 'break-all',
}

const MUTED_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-label-tertiary, rgba(0, 0, 0, 0.6))',
}

const WARNING_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-state-warning-primary, #b54708)',
  lineHeight: 1.35,
}

const FORM_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
}

const FIELD_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
}

const FIELDSET_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  margin: 0,
  padding: '6px 8px',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))',
  borderRadius: 'var(--dsw-radius-sm, 8px)',
}

const OPTION_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
}

const OPTION_LABEL_STYLE: React.CSSProperties = {
  fontSize: 12,
}

const LABEL_STYLE: React.CSSProperties = {
  fontWeight: 600,
  fontSize: 11,
}

const REQUIRED_STYLE: React.CSSProperties = {
  color: 'var(--dsw-alias-state-error-primary, #b42318)',
}

const DESCRIPTION_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-label-tertiary, rgba(0, 0, 0, 0.6))',
  lineHeight: 1.35,
}

const INPUT_STYLE: React.CSSProperties = {
  fontSize: 12,
  padding: '4px 6px',
  borderRadius: 'var(--dsw-radius-sm, 6px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))',
  background: 'transparent',
  color: 'inherit',
  width: '100%',
  boxSizing: 'border-box',
}

const ERROR_STYLE: React.CSSProperties = {
  fontSize: 11,
  color: 'var(--dsw-alias-state-error-primary, #b42318)',
  wordBreak: 'break-word',
}

const FOOTER_STYLE: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
  flexWrap: 'wrap',
}

const BUTTON_STYLE: React.CSSProperties = {
  font: 'inherit',
  fontSize: 11,
  fontWeight: 600,
  padding: '4px 10px',
  borderRadius: 'var(--dsw-radius-sm, 6px)',
  border: '1px solid var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.2))',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
}

const PRIMARY_BUTTON_STYLE: React.CSSProperties = {
  ...BUTTON_STYLE,
  border: '1px solid transparent',
  background: 'var(--dsw-alias-state-info-primary, #2563eb)',
  color: '#fff',
}
