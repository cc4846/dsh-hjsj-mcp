import crypto from 'node:crypto'
import { ErrorCode, UrlElicitationRequiredError, type ElicitResult } from '@modelcontextprotocol/sdk/types.js'
import {
  elicitationAllowsForm,
  elicitationAllowsUrl,
  normalizeElicitationSetting,
  resolveToolCallTimeoutMs,
  type ElicitationSetting,
  type ServerConfig,
} from './config'
import { stripControlAndBidiCharacters } from './text-safety'

/** A human is typing into a form or finishing an OAuth flow, so this is far longer than `toolCallTimeoutMs`. */
export const DEFAULT_ELICITATION_TIMEOUT_MS = 5 * 60 * 1000

/** Server-authored prompt text is truncated to this many characters before it reaches the browser. */
export const MAX_ELICITATION_MESSAGE_LENGTH = 2000

/** Longer URLs are rejected outright rather than displayed. */
export const MAX_ELICITATION_URL_LENGTH = 4096

/** Titles/descriptions inside a server-supplied form schema are truncated to these lengths. */
export const MAX_FORM_TITLE_LENGTH = 200
export const MAX_FORM_DESCRIPTION_LENGTH = 1000

/** Upper bound on outstanding elicitation requests; beyond this a request is declined with `cancel`. */
export const MAX_PENDING_ELICITATIONS = 32

/** Form schemas with more properties than this are refused rather than rendered. */
export const MAX_FORM_PROPERTIES = 64

/** Enum/`oneOf`/`anyOf` option lists are cut at this length. */
export const MAX_FORM_OPTIONS = 256

/** Bounds on a single option value/title and on a property name. */
export const MAX_FORM_OPTION_LENGTH = 256
export const MAX_PROPERTY_NAME_LENGTH = 128

/**
 * Property names that would reach an object's prototype if assigned with
 * bracket notation. A server schema (or a response echoing those keys) must
 * never be able to redefine `properties`/`content` internals.
 */
export const FORBIDDEN_PROPERTY_NAMES: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype'])

export type ElicitationMode = 'form' | 'url'
export type ElicitationAction = 'accept' | 'decline' | 'cancel'

/** One value a form elicitation may carry back to the server (see `ElicitResultSchema`'s `content`). */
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

/** The shape of an `elicitation/create` request in form mode (structurally compatible with the SDK's params). */
export interface FormElicitationRequest {
  message: string
  mode?: 'form'
  requestedSchema: ElicitationFormSchema
}

/** The shape of an `elicitation/create` request in URL mode (structurally compatible with the SDK's params). */
export interface UrlElicitationRequest {
  message: string
  mode: 'url'
  elicitationId: string
  url: string
}

/** One pending request as the browser sees it: no resolve/reject handles, no raw config. */
export interface PendingElicitationSnapshot {
  requestId: string
  serverName: string
  mode: ElicitationMode
  message: string
  createdAt: number
  expiresAt: number
  /** Present for form mode only. */
  requestedSchema?: ElicitationFormSchema
  /** Present for URL mode only: the validated (https, credential-free) target. */
  url?: string
  origin?: string
  host?: string
  elicitationId?: string
  /** True when this came from a `UrlElicitationRequired` tool error rather than an `elicitation/create` request. */
  outOfBand: boolean
}

interface PendingElicitation extends PendingElicitationSnapshot {
  resolve: (result: ElicitResult) => void
  timer: ReturnType<typeof setTimeout>
  /** Detaches the abort listener when the request settles for any other reason. */
  removeAbortListener?: () => void
}

export interface ElicitationBrokerOptions {
  /** Per-server elicitation policy; defaults to `form` when unset (see `normalizeElicitationSetting`). */
  policyFor?: (serverName: string) => ElicitationSetting | undefined
  timeoutMs?: number
  maxPending?: number
  now?: () => number
  /** Called after any change to the pending set, so the host can push `elicitation/changed`. */
  onChanged?: () => void
  generateRequestId?: () => string
}

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

const PROPERTY_TYPES = new Set(['string', 'number', 'integer', 'boolean', 'array'])
const PROPERTY_FORMATS = new Set(['email', 'uri', 'date', 'date-time'])

/** Bounds on a server-supplied `elicitationId`. */
export const MAX_ELICITATION_ID_LENGTH = 256

/**
 * Whether a server-chosen property name can be used as an object key safely:
 * bounded, not a prototype key, and free of control/bidi characters (which
 * cannot be stripped without changing the key the server expects back).
 */
export function isSafePropertyName(name: string): boolean {
  if (name.length === 0 || name.length > MAX_PROPERTY_NAME_LENGTH) return false
  if (FORBIDDEN_PROPERTY_NAMES.has(name)) return false
  return stripControlAndBidiCharacters(name) === name
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Strips control characters (including ANSI escapes) and bounds the length
 * of server-authored text before it is shown to the human or served over
 * the elicitation RPC.
 */
export function sanitizeElicitationText(text: string, maxLength: number): string {
  const stripped = stripControlAndBidiCharacters(text)
  return stripped.length > maxLength ? `${stripped.slice(0, maxLength)}…` : stripped
}

/**
 * Validates a URL-mode elicitation target: `https:` only (plus `http:` on a
 * loopback host for local development), no embedded credentials. Returns the
 * parsed pieces the UI needs to show the human *where* the link goes.
 */
export function validateElicitationUrl(
  raw: unknown
): { ok: true; url: string; origin: string; host: string } | { ok: false; reason: string } {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return { ok: false, reason: 'Elicitation URL is missing' }
  }
  if (raw.length > MAX_ELICITATION_URL_LENGTH) {
    return { ok: false, reason: 'Elicitation URL is too long' }
  }

  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    return { ok: false, reason: 'Elicitation URL is not a valid absolute URL' }
  }

  const isLoopbackHttp = parsed.protocol === 'http:' && LOCAL_HOSTNAMES.has(parsed.hostname)
  if (parsed.protocol !== 'https:' && !isLoopbackHttp) {
    return {
      ok: false,
      reason: `Elicitation URL scheme "${parsed.protocol}" is not allowed (https, or http on localhost)`,
    }
  }
  if (parsed.username || parsed.password) {
    return { ok: false, reason: 'Elicitation URL must not embed credentials' }
  }

  return { ok: true, url: parsed.toString(), origin: parsed.origin, host: parsed.host }
}

function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function isValidDateTime(value: string): boolean {
  // RFC 3339: a full calendar date, `T`, wall-clock time with seconds, then
  // `Z` or a numeric offset. `Date.parse('2026')` would otherwise pass.
  if (!/^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})$/.test(value)) {
    return false
  }
  return !Number.isNaN(Date.parse(value))
}

function isValidUri(value: string): boolean {
  try {
    // A relative reference has no scheme; require an absolute URI.
    return Boolean(new URL(value))
  } catch {
    return false
  }
}

function enumOptions(property: ElicitationPropertySchema): string[] | undefined {
  if (Array.isArray(property.enum)) return property.enum.filter((value): value is string => typeof value === 'string')
  return optionConstants(property.oneOf) ?? optionConstants(property.anyOf)
}

/** Reads `const` out of a `oneOf`/`anyOf` list, skipping anything that is not an object with a string `const`. */
function optionConstants(options: unknown): string[] | undefined {
  if (!Array.isArray(options)) return undefined
  const constants: string[] = []
  for (const option of options.slice(0, MAX_FORM_OPTIONS)) {
    if (option && typeof option === 'object' && typeof (option as { const?: unknown }).const === 'string') {
      constants.push((option as { const: string }).const)
    }
  }
  return constants
}

function itemOptions(property: ElicitationPropertySchema): string[] | undefined {
  const items = property.items
  if (!items || typeof items !== 'object') return undefined
  if (Array.isArray(items.enum)) return items.enum.filter((value): value is string => typeof value === 'string')
  return optionConstants(items.anyOf)
}

function validateStringValue(name: string, property: ElicitationPropertySchema, value: unknown): string | null {
  if (typeof value !== 'string') return `Field "${name}" must be a string`
  const options = enumOptions(property)
  if (options && !options.includes(value)) return `Field "${name}" must be one of: ${options.join(', ')}`
  if (typeof property.minLength === 'number' && value.length < property.minLength) {
    return `Field "${name}" must be at least ${property.minLength} characters`
  }
  if (typeof property.maxLength === 'number' && value.length > property.maxLength) {
    return `Field "${name}" must be at most ${property.maxLength} characters`
  }
  switch (property.format) {
    case 'email':
      if (!EMAIL_PATTERN.test(value)) return `Field "${name}" must be an email address`
      break
    case 'uri':
      if (!isValidUri(value)) return `Field "${name}" must be an absolute URI`
      break
    case 'date':
      if (!isValidDate(value)) return `Field "${name}" must be a date (YYYY-MM-DD)`
      break
    case 'date-time':
      if (!isValidDateTime(value)) return `Field "${name}" must be a date-time`
      break
  }
  return null
}

function validateNumberValue(name: string, property: ElicitationPropertySchema, value: unknown): string | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return `Field "${name}" must be a number`
  if (property.type === 'integer' && !Number.isInteger(value)) return `Field "${name}" must be an integer`
  if (typeof property.minimum === 'number' && value < property.minimum) {
    return `Field "${name}" must be at least ${property.minimum}`
  }
  if (typeof property.maximum === 'number' && value > property.maximum) {
    return `Field "${name}" must be at most ${property.maximum}`
  }
  return null
}

function validateArrayValue(name: string, property: ElicitationPropertySchema, value: unknown): string | null {
  if (!Array.isArray(value) || value.some(item => typeof item !== 'string')) {
    return `Field "${name}" must be a list of strings`
  }
  const options = itemOptions(property)
  if (options) {
    const invalid = (value as string[]).find(item => !options.includes(item))
    if (invalid !== undefined) return `Field "${name}" contains an unsupported value: ${invalid}`
  }
  if (typeof property.minItems === 'number' && value.length < property.minItems) {
    return `Field "${name}" must have at least ${property.minItems} selections`
  }
  if (typeof property.maxItems === 'number' && value.length > property.maxItems) {
    return `Field "${name}" must have at most ${property.maxItems} selections`
  }
  return null
}

/**
 * Validates a form elicitation response against the server's
 * `requestedSchema` before it is returned as `{ action: 'accept', content }`.
 * Unknown fields are rejected rather than silently forwarded, and fields
 * that are neither required nor present are omitted from the returned
 * content.
 */
export function validateElicitationContent(
  schema: ElicitationFormSchema | undefined,
  content: unknown
):
  | { ok: true; content: Record<string, ElicitationValue> }
  | { ok: false; reason: string } {
  if (!schema || typeof schema.properties !== 'object' || schema.properties === null) {
    return { ok: false, reason: 'Elicitation request is missing a requested schema' }
  }
  const value = content === undefined ? {} : content
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ok: false, reason: 'Elicitation response must be an object' }
  }

  const provided = value as Record<string, unknown>
  const known = new Set(Object.keys(schema.properties))
  for (const key of Object.keys(provided)) {
    // A `__proto__`/`constructor`/`prototype` own property (JSON.parse can
    // produce one) is never a legitimate answer and is refused outright.
    if (FORBIDDEN_PROPERTY_NAMES.has(key)) {
      return { ok: false, reason: `Unexpected field "${key}" in elicitation response` }
    }
    if (!known.has(key)) return { ok: false, reason: `Unexpected field "${key}" in elicitation response` }
  }

  const required = new Set(schema.required ?? [])
  const validated: Record<string, ElicitationValue> = Object.create(null) as Record<string, ElicitationValue>

  for (const [name, property] of Object.entries(schema.properties)) {
    // `Object.hasOwn` rather than a bracket read: an inherited property (e.g.
    // `toString`) must never be mistaken for an answer.
    const fieldValue = Object.hasOwn(provided, name) ? provided[name] : undefined
    if (fieldValue === undefined) {
      if (required.has(name)) return { ok: false, reason: `Field "${name}" is required` }
      continue
    }

    // A schema may declare options without a `type` (implicit string enum).
    const type = property.type ?? (enumOptions(property) ? 'string' : undefined)

    let error: string | null = null
    switch (type) {
      case 'string':
        error = validateStringValue(name, property, fieldValue)
        break
      case 'number':
      case 'integer':
        error = validateNumberValue(name, property, fieldValue)
        break
      case 'boolean':
        error = typeof fieldValue === 'boolean' ? null : `Field "${name}" must be a boolean`
        break
      case 'array':
        error = validateArrayValue(name, property, fieldValue)
        break
      default:
        error = `Field "${name}" has an unsupported schema type`
        break
    }
    if (error) return { ok: false, reason: error }

    validated[name] = fieldValue as ElicitationValue
  }

  return { ok: true, content: validated }
}

function sanitizeOptionalText(value: unknown, maxLength: number): string | undefined {
  return typeof value === 'string' ? sanitizeElicitationText(value, maxLength) : undefined
}

function sanitizeOptionalNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

/** Enum values are echoed back to the server, so their text is kept verbatim; only length and shape are bounded. */
function sanitizeEnumValues(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const values = value
    .slice(0, MAX_FORM_OPTIONS)
    .filter((item): item is string => typeof item === 'string' && item.length <= MAX_FORM_OPTION_LENGTH)
  return values.length > 0 ? values : undefined
}

/** Display-only names (labels) are stripped/bounded like any other server text. */
function sanitizeOptionLabels(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined
  const labels = value
    .slice(0, MAX_FORM_OPTIONS)
    .filter((item): item is string => typeof item === 'string')
    .map(item => sanitizeElicitationText(item, MAX_FORM_OPTION_LENGTH))
  return labels.length > 0 ? labels : undefined
}

/** Whitelists `oneOf`/`anyOf`: each option must be an object with a string `const`; only the title is rewritten. */
function sanitizeOptionObjects(value: unknown): { const: string; title: string }[] | undefined {
  if (!Array.isArray(value)) return undefined
  const options: { const: string; title: string }[] = []
  for (const option of value.slice(0, MAX_FORM_OPTIONS)) {
    if (!option || typeof option !== 'object' || Array.isArray(option)) continue
    const constant = (option as { const?: unknown }).const
    if (typeof constant !== 'string' || constant.length > MAX_FORM_OPTION_LENGTH) continue
    const title = (option as { title?: unknown }).title
    options.push({
      const: constant,
      title: typeof title === 'string' && title
        ? sanitizeElicitationText(title, MAX_FORM_OPTION_LENGTH)
        : constant,
    })
  }
  return options.length > 0 ? options : undefined
}

/**
 * Rebuilds one server-supplied property from an explicit whitelist. Every
 * field is type-checked before it is copied, and nothing else from the
 * server's object (extra keys, getter-backed values, nested junk) survives.
 * Returns `undefined` for a property whose shape is not renderable.
 */
function sanitizeProperty(raw: unknown): ElicitationPropertySchema | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const input = raw as Record<string, unknown>

  const enumValues = sanitizeEnumValues(input.enum)
  const oneOf = sanitizeOptionObjects(input.oneOf)
  const anyOf = sanitizeOptionObjects(input.anyOf)
  const hasOptions = Boolean(enumValues || oneOf || anyOf)

  const declaredType = typeof input.type === 'string' && PROPERTY_TYPES.has(input.type)
    ? input.type as ElicitationPropertySchema['type']
    : undefined
  const type = declaredType ?? (hasOptions ? 'string' : undefined)
  if (!type) return undefined

  const property: ElicitationPropertySchema = { type }
  const title = sanitizeOptionalText(input.title, MAX_FORM_TITLE_LENGTH)
  if (title !== undefined) property.title = title
  const description = sanitizeOptionalText(input.description, MAX_FORM_DESCRIPTION_LENGTH)
  if (description !== undefined) property.description = description

  switch (type) {
    case 'string': {
      if (enumValues) property.enum = enumValues
      const enumNames = sanitizeOptionLabels(input.enumNames)
      if (enumNames) property.enumNames = enumNames
      if (oneOf) property.oneOf = oneOf
      if (anyOf) property.anyOf = anyOf
      const minLength = sanitizeOptionalNumber(input.minLength)
      if (minLength !== undefined) property.minLength = minLength
      const maxLength = sanitizeOptionalNumber(input.maxLength)
      if (maxLength !== undefined) property.maxLength = maxLength
      if (typeof input.format === 'string' && PROPERTY_FORMATS.has(input.format)) {
        property.format = input.format as ElicitationPropertySchema['format']
      }
      if (typeof input.default === 'string') property.default = input.default
      break
    }
    case 'number':
    case 'integer': {
      const minimum = sanitizeOptionalNumber(input.minimum)
      if (minimum !== undefined) property.minimum = minimum
      const maximum = sanitizeOptionalNumber(input.maximum)
      if (maximum !== undefined) property.maximum = maximum
      const defaultValue = sanitizeOptionalNumber(input.default)
      if (defaultValue !== undefined) property.default = defaultValue
      break
    }
    case 'boolean': {
      if (typeof input.default === 'boolean') property.default = input.default
      break
    }
    case 'array': {
      const minItems = sanitizeOptionalNumber(input.minItems)
      if (minItems !== undefined) property.minItems = minItems
      const maxItems = sanitizeOptionalNumber(input.maxItems)
      if (maxItems !== undefined) property.maxItems = maxItems
      const items = input.items
      if (items && typeof items === 'object' && !Array.isArray(items)) {
        const itemInput = items as Record<string, unknown>
        const itemEnum = sanitizeEnumValues(itemInput.enum)
        const itemAnyOf = sanitizeOptionObjects(itemInput.anyOf)
        const sanitizedItems: NonNullable<ElicitationPropertySchema['items']> = { type: 'string' }
        if (itemEnum) sanitizedItems.enum = itemEnum
        if (itemAnyOf) sanitizedItems.anyOf = itemAnyOf
        property.items = sanitizedItems
      }
      const defaultValues = sanitizeEnumValues(input.default)
      if (defaultValues) property.default = defaultValues
      break
    }
  }

  return property
}

/**
 * Copies a server-supplied form schema into the bounded, null-prototype
 * snapshot served to the browser.
 *
 * Refuses (returns `undefined`) a schema that is not an object, has more than
 * {@link MAX_FORM_PROPERTIES} properties, or whose every property had to be
 * dropped; the caller answers `cancel` in that case.
 */
function sanitizeFormSchema(schema: ElicitationFormSchema | undefined): ElicitationFormSchema | undefined {
  if (!schema || typeof schema !== 'object') return undefined
  if (typeof schema.properties !== 'object' || schema.properties === null || Array.isArray(schema.properties)) {
    return undefined
  }

  const entries = Object.entries(schema.properties)
  if (entries.length === 0 || entries.length > MAX_FORM_PROPERTIES) return undefined

  const properties: Record<string, ElicitationPropertySchema> = Object.create(null) as Record<string, ElicitationPropertySchema>
  for (const [name, rawProperty] of entries) {
    if (!isSafePropertyName(name)) continue
    const property = sanitizeProperty(rawProperty)
    if (property) properties[name] = property
  }
  if (Object.keys(properties).length === 0) return undefined

  const required = Array.isArray(schema.required)
    ? [...new Set(schema.required.filter((name): name is string => (
      typeof name === 'string' && isSafePropertyName(name) && Object.hasOwn(properties, name)
    )))]
    : undefined

  return { type: 'object', properties, required }
}

/**
 * Host-side broker for MCP elicitation. One instance per plugin; the server
 * pool registers each connected client's `elicitation/create` handler
 * against it, and the browser resolves them through `elicitation/respond`.
 *
 * Pending requests live only in memory and are always settled: by the human
 * (accept/decline/cancel), by the server's `elicitation/complete`
 * notification, by the per-request timeout, or by `cancelServer()` when the
 * server disconnects or the plugin unloads. A server is therefore never left
 * waiting on a client that has gone away.
 */
export class ElicitationBroker {
  private pending = new Map<string, PendingElicitation>()
  private policyFor: (serverName: string) => ElicitationSetting | undefined
  private timeoutMs: number
  private maxPending: number
  private now: () => number
  private onChanged?: () => void
  private generateRequestId: () => string

  constructor(options: ElicitationBrokerOptions = {}) {
    this.policyFor = options.policyFor ?? (() => undefined)
    this.timeoutMs = options.timeoutMs ?? DEFAULT_ELICITATION_TIMEOUT_MS
    this.maxPending = options.maxPending ?? MAX_PENDING_ELICITATIONS
    this.now = options.now ?? (() => Date.now())
    this.onChanged = options.onChanged
    this.generateRequestId = options.generateRequestId ?? (() => crypto.randomUUID())
  }

  /** The elicitation modes allowed for a server, per its configured policy. */
  policy(serverName: string): ElicitationSetting {
    return normalizeElicitationSetting(this.policyFor(serverName))
  }

  /**
   * Registers an `elicitation/create` request in form mode and resolves once
   * the human answers. Returns `{ action: 'cancel' }` without queueing
   * anything when form elicitation is not permitted for this server.
   */
  requestForm(serverName: string, params: FormElicitationRequest, signal?: AbortSignal): Promise<ElicitResult> {
    if (!elicitationAllowsForm(this.policy(serverName))) {
      return Promise.resolve({ action: 'cancel' })
    }
    // A schema this host refuses to render (empty, oversized, wholly unsafe)
    // is answered with `cancel` rather than shown as an unanswerable form.
    const requestedSchema = sanitizeFormSchema(params.requestedSchema)
    if (!requestedSchema) {
      return Promise.resolve({ action: 'cancel' })
    }
    return this.enqueue({
      serverName,
      mode: 'form',
      outOfBand: false,
      message: sanitizeElicitationText(String(params.message ?? ''), MAX_ELICITATION_MESSAGE_LENGTH),
      requestedSchema,
      signal,
    }).result
  }

  /**
   * Registers an `elicitation/create` request in URL mode. A URL that is not
   * https (or loopback http) is dropped immediately with `cancel`: the human
   * is never shown a link this host refuses to open.
   */
  requestUrl(serverName: string, params: UrlElicitationRequest, signal?: AbortSignal): Promise<ElicitResult> {
    if (!elicitationAllowsUrl(this.policy(serverName))) {
      return Promise.resolve({ action: 'cancel' })
    }
    const validated = validateElicitationUrl(params.url)
    if (!validated.ok) {
      console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": ${validated.reason}`)
      return Promise.resolve({ action: 'cancel' })
    }
    // The id is how a later `notifications/elicitation/complete` identifies
    // this flow; an empty one could never be matched.
    const elicitationId = typeof params.elicitationId === 'string' ? params.elicitationId.trim() : ''
    if (elicitationId === '' || elicitationId.length > MAX_ELICITATION_ID_LENGTH) {
      console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": missing or oversized elicitationId`)
      return Promise.resolve({ action: 'cancel' })
    }
    return this.enqueue({
      serverName,
      mode: 'url',
      outOfBand: false,
      message: sanitizeElicitationText(String(params.message ?? ''), MAX_ELICITATION_MESSAGE_LENGTH),
      url: validated.url,
      origin: validated.origin,
      host: validated.host,
      elicitationId,
      signal,
    }).result
  }

  /**
   * Surfaces the URL elicitations embedded in a `UrlElicitationRequired`
   * tool error (-32042). Resolves `true` only when the human accepted every
   * one of them; the caller then retries the tool call once. A server whose
   * policy forbids URL mode, or a request containing an invalid URL, gets
   * `false` (the original error is rethrown) without any UI.
   */
  async awaitUrlElicitations(
    serverName: string,
    elicitations: readonly UrlElicitationRequest[],
    signal?: AbortSignal
  ): Promise<boolean> {
    if (!elicitationAllowsUrl(this.policy(serverName))) return false
    if (elicitations.length === 0 || elicitations.length > MAX_PENDING_ELICITATIONS) return false
    if (signal?.aborted) return false

    const prepared: {
      message: string
      url: string
      origin: string
      host: string
      elicitationId: string
    }[] = []
    for (const elicitation of elicitations) {
      const validated = validateElicitationUrl(elicitation?.url)
      if (!validated.ok) {
        console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": ${validated.reason}`)
        return false
      }
      const elicitationId = typeof elicitation.elicitationId === 'string' ? elicitation.elicitationId.trim() : ''
      if (elicitationId === '' || elicitationId.length > MAX_ELICITATION_ID_LENGTH) {
        console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": missing or oversized elicitationId`)
        return false
      }
      prepared.push({
        message: sanitizeElicitationText(String(elicitation.message ?? ''), MAX_ELICITATION_MESSAGE_LENGTH),
        url: validated.url,
        origin: validated.origin,
        host: validated.host,
        elicitationId,
      })
    }

    // All-or-nothing: refuse the batch up front rather than presenting a
    // partial set the human could never satisfy.
    if (this.pending.size + prepared.length > this.maxPending) return false

    const entries = prepared.map(fields => this.enqueue({ serverName, mode: 'url', outOfBand: true, ...fields, signal }))
    const batchIds = entries.map(entry => entry.requestId).filter(id => id !== '')
    if (batchIds.length !== entries.length) {
      // One entry could not be queued (aborted while enqueueing); clear siblings.
      for (const id of batchIds) this.settle(id, { action: 'cancel' })
      return false
    }

    const results = await Promise.all(entries.map(async entry => {
      const result = await entry.result
      if (result.action !== 'accept') {
        // A decline/cancel on any prompt in the batch ends the whole flow, so
        // the siblings stop waiting on a human who has already said no.
        for (const id of batchIds) {
          if (id !== entry.requestId) this.settle(id, { action: 'cancel' })
        }
      }
      return result
    }))
    return results.every(result => result.action === 'accept')
  }

  /** Resolves every pending URL elicitation matching a `notifications/elicitation/complete` for this server. */
  complete(serverName: string, elicitationId: string): void {
    if (typeof elicitationId !== 'string') return
    const trimmed = elicitationId.trim()
    if (trimmed === '') return
    for (const pending of [...this.pending.values()]) {
      if (pending.serverName === serverName && pending.mode === 'url' && pending.elicitationId === trimmed) {
        this.settle(pending.requestId, { action: 'accept' })
      }
    }
  }

  /** Sanitized view of every outstanding request, oldest first. */
  list(): PendingElicitationSnapshot[] {
    return [...this.pending.values()]
      .sort((a, b) => a.createdAt - b.createdAt || a.requestId.localeCompare(b.requestId))
      .map(({ resolve: _resolve, timer: _timer, removeAbortListener: _abort, ...snapshot }) => snapshot)
  }

  /**
   * Resolves one pending request. Form responses are validated against the
   * server's schema first; an invalid response throws (and changes nothing)
   * so the browser can keep the form open and show the reason.
   */
  respond(requestId: string, action: ElicitationAction, content?: unknown): void {
    const pending = this.pending.get(requestId)
    if (!pending) {
      throw new Error('Unknown or expired elicitation request')
    }

    if (action === 'accept' && pending.mode === 'form') {
      const validation = validateElicitationContent(pending.requestedSchema, content)
      if (!validation.ok) {
        throw new Error(validation.reason)
      }
      this.settle(requestId, { action: 'accept', content: validation.content })
      return
    }

    this.settle(requestId, { action })
  }

  /** Settles every pending request for one server with `cancel` (disconnect, eviction, manual retry). */
  cancelServer(serverName: string): void {
    for (const pending of [...this.pending.values()]) {
      if (pending.serverName === serverName) {
        this.settle(pending.requestId, { action: 'cancel' })
      }
    }
  }

  /** Settles every pending request with `cancel` (plugin unload). */
  dispose(): void {
    for (const requestId of [...this.pending.keys()]) {
      this.settle(requestId, { action: 'cancel' })
    }
  }

  private enqueue(params: {
    serverName: string
    mode: ElicitationMode
    outOfBand: boolean
    message: string
    requestedSchema?: ElicitationFormSchema
    url?: string
    origin?: string
    host?: string
    elicitationId?: string
    /** Aborts the pending request (e.g. the tool call it belongs to was cancelled). */
    signal?: AbortSignal
  }): { requestId: string; result: Promise<ElicitResult> } {
    if (this.pending.size >= this.maxPending || params.signal?.aborted) {
      return { requestId: '', result: Promise.resolve({ action: 'cancel' }) }
    }

    const requestId = this.generateRequestId()
    const createdAt = this.now()
    const { signal, ...fields } = params

    const result = new Promise<ElicitResult>(resolve => {
      const timer = setTimeout(() => {
        this.settle(requestId, { action: 'cancel' })
      }, this.timeoutMs)
      // Never keep the host process alive just for a waiting elicitation.
      timer.unref?.()

      let removeAbortListener: (() => void) | undefined
      if (signal) {
        const onAbort = () => this.settle(requestId, { action: 'cancel' })
        signal.addEventListener('abort', onAbort, { once: true })
        removeAbortListener = () => signal.removeEventListener('abort', onAbort)
      }

      this.pending.set(requestId, {
        ...fields,
        requestId,
        createdAt,
        expiresAt: createdAt + this.timeoutMs,
        resolve,
        timer,
        removeAbortListener,
      })
      this.emitChanged()
    })

    return { requestId, result }
  }

  private settle(requestId: string, result: ElicitResult): void {
    const pending = this.pending.get(requestId)
    if (!pending) return
    clearTimeout(pending.timer)
    pending.removeAbortListener?.()
    this.pending.delete(requestId)
    pending.resolve(result)
    this.emitChanged()
  }

  private emitChanged(): void {
    try {
      this.onChanged?.()
    } catch {
      // Ignored: a listener must not be able to wedge the broker.
    }
  }
}

/** The `UrlElicitationRequired` (-32042) URL elicitations carried by a tool error, if any. */
export function urlElicitationsFromError(err: unknown): UrlElicitationRequest[] {
  if (err instanceof UrlElicitationRequiredError) {
    return err.elicitations as UrlElicitationRequest[]
  }
  if (err && typeof err === 'object') {
    const candidate = err as { code?: unknown; data?: { elicitations?: unknown } }
    if (candidate.code === ErrorCode.UrlElicitationRequired && Array.isArray(candidate.data?.elicitations)) {
      return candidate.data.elicitations as UrlElicitationRequest[]
    }
  }
  return []
}

/**
 * Runs one tool call, and if the server answers with `UrlElicitationRequired`
 * (-32042) surfaces those URLs to the human through the broker and retries
 * the call exactly once after they are all accepted. Declines, timeouts, and
 * servers not allowed URL elicitation rethrow the original error so the
 * caller never sees a silently-swallowed failure.
 */
export async function callWithUrlElicitations<T>(
  broker: ElicitationBroker | undefined,
  serverName: string,
  call: () => Promise<T>,
  signal?: AbortSignal
): Promise<T> {
  try {
    return await call()
  } catch (err) {
    if (!broker) throw err
    const elicitations = urlElicitationsFromError(err)
    if (elicitations.length === 0) throw err
    const accepted = await broker.awaitUrlElicitations(serverName, elicitations, signal)
    if (!accepted) throw err
    // The abort may have fired while the human was deciding; the retry would
    // just fail, and the caller already has the original error.
    if (signal?.aborted) throw err
    return await call()
  }
}

/**
 * Resolves the timeout for a request that may block on a human: in-band
 * elicitation (`elicitation/create`) and task-augmented calls can sit in
 * `input_required`/form-filling for minutes, so the ordinary
 * `toolCallTimeoutMs` would abort them long before the elicitation broker's
 * own 5-minute timeout. Servers that allow either get at least
 * {@link DEFAULT_ELICITATION_TIMEOUT_MS}; everything else keeps the plain
 * tool-call timeout.
 */
export function resolveHumanInteractionTimeout(
  serverConfig: Pick<ServerConfig, 'toolCallTimeoutMs' | 'elicitation' | 'enableTasks'> | undefined,
  defaultTimeoutMs: number | undefined
): number {
  const base = resolveToolCallTimeoutMs(serverConfig, defaultTimeoutMs)
  const mayWaitOnHuman = serverConfig?.enableTasks === true
    || elicitationAllowsForm(serverConfig?.elicitation)
    || elicitationAllowsUrl(serverConfig?.elicitation)
  return mayWaitOnHuman ? Math.max(base, DEFAULT_ELICITATION_TIMEOUT_MS) : base
}
