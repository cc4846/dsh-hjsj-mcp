/**
 * Parser for the JSON configuration format used by MCP clients
 * (`{ "mcpServers": { "<name>": { ... } } }`).
 *
 * The JSON file is parsed in the browser; every entry is validated here and
 * then sent to the existing `mcp-apps/servers/upsert` host RPC, which remains
 * the authoritative write path (URL/SSRF checks, YAML conflicts, limits).
 */

import { MAX_SERVER_DISPLAY_NAME_LENGTH } from '../constants'

export const JSON_IMPORT_MAX_BYTES = 1024 * 1024

export type JsonImportTransport = 'streamable-http' | 'sse'
export type AppPolicy = 'deny' | 'approve' | 'allow' | boolean

export type JsonImportIssueCode =
  | 'invalidEntry'
  | 'invalidName'
  | 'duplicateName'
  | 'stdioNotSupported'
  | 'unsupportedType'
  | 'missingUrl'
  | 'invalidHeaders'
  | 'invalidField'
  | 'invalidOAuth'

export interface JsonImportIssue {
  name: string
  code: JsonImportIssueCode
  detail?: string
}

export interface ImportedServerConfig {
  name: string
  /** Optional human-readable name; `name` stays the stable server ID. */
  displayName?: string
  transport: JsonImportTransport
  url: string
  headers?: Record<string, string>
  toolCallTimeoutMs?: number
  allowAppToolCalls?: AppPolicy
  allowAppMessages?: AppPolicy
  elicitation?: 'deny' | 'form'
  enableTasks?: boolean
  maxMessageBytes?: number
  oauth?: true | Record<string, unknown>
}

export type McpJsonImportResult =
  | { ok: true; servers: ImportedServerConfig[]; issues: JsonImportIssue[] }
  | { ok: false; error: 'invalid-json' | 'missing-mcp-servers' }

const SERVER_NAME_REGEX = /^(?!.*__)(?!.*_$)[a-zA-Z0-9_-]+$/
const FORBIDDEN_SERVER_NAMES = new Set(['__proto__', 'constructor', 'prototype'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeTransport(value: unknown): JsonImportTransport | 'stdio' | null {
  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  if (
    normalized === 'streamablehttp'
    || normalized === 'streamable-http'
    || normalized === 'streamable_http'
    || normalized === 'http'
  ) {
    return 'streamable-http'
  }
  if (normalized === 'sse') return 'sse'
  if (normalized === 'stdio') return 'stdio'
  return null
}

function parseHeaders(
  raw: unknown,
  issues: JsonImportIssue[],
  name: string,
): Record<string, string> | undefined {
  if (raw === undefined) return undefined
  if (!isRecord(raw)) {
    issues.push({ name, code: 'invalidHeaders' })
    return undefined
  }
  const headers: Record<string, string> = {}
  for (const [key, value] of Object.entries(raw)) {
    if (
      !key
      || typeof value !== 'string'
      || /[\r\n\0]/.test(key)
      || /[\r\n\0]/.test(value)
    ) {
      issues.push({ name, code: 'invalidHeaders' })
      return undefined
    }
    if (value.length > 0) headers[key] = value
  }
  return Object.keys(headers).length > 0 ? headers : undefined
}

function parsePolicy(
  raw: unknown,
  field: string,
  name: string,
  issues: JsonImportIssue[],
): AppPolicy | undefined {
  if (raw === undefined) return undefined
  if (typeof raw === 'boolean') return raw
  if (raw === 'deny' || raw === 'approve' || raw === 'allow') return raw
  issues.push({ name, code: 'invalidField', detail: field })
  return undefined
}

export function parseMcpServersJson(text: string): McpJsonImportResult {
  let root: unknown
  try {
    root = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    return { ok: false, error: 'invalid-json' }
  }
  if (!isRecord(root) || !isRecord(root.mcpServers)) {
    return { ok: false, error: 'missing-mcp-servers' }
  }
  const entries = Object.entries(root.mcpServers)
  if (entries.length === 0) {
    return { ok: false, error: 'missing-mcp-servers' }
  }

  const servers: ImportedServerConfig[] = []
  const issues: JsonImportIssue[] = []
  const seen = new Set<string>()

  for (const [rawName, rawConfig] of entries) {
    const name = rawName.trim()
    const issueLabel = name || rawName || '(unnamed)'
    if (!name || FORBIDDEN_SERVER_NAMES.has(name) || !SERVER_NAME_REGEX.test(name)) {
      issues.push({ name: issueLabel, code: 'invalidName' })
      continue
    }
    if (seen.has(name)) {
      issues.push({ name, code: 'duplicateName' })
      continue
    }
    seen.add(name)
    if (!isRecord(rawConfig)) {
      issues.push({ name, code: 'invalidEntry' })
      continue
    }

    const entryIssues: JsonImportIssue[] = []
    let displayName: string | undefined
    if (rawConfig.name !== undefined) {
      if (typeof rawConfig.name !== 'string' || /[\r\n\0]/.test(rawConfig.name)) {
        entryIssues.push({ name, code: 'invalidField', detail: 'name' })
      } else {
        const trimmedDisplayName = rawConfig.name.trim()
        if (trimmedDisplayName.length > MAX_SERVER_DISPLAY_NAME_LENGTH) {
          entryIssues.push({ name, code: 'invalidField', detail: 'name' })
        } else if (trimmedDisplayName) {
          displayName = trimmedDisplayName
        }
      }
    }
    const rawTransport = rawConfig.transport !== undefined ? rawConfig.transport : rawConfig.type
    const hasStdioHint = rawTransport === 'stdio'
      || rawConfig.command !== undefined
      || rawConfig.args !== undefined
      || rawConfig.env !== undefined
    let transport: JsonImportTransport = 'streamable-http'
    if (rawTransport === undefined || rawTransport === null || rawTransport === '') {
      if (hasStdioHint) entryIssues.push({ name, code: 'stdioNotSupported' })
    } else {
      const normalized = normalizeTransport(rawTransport)
      if (normalized === 'stdio') {
        entryIssues.push({ name, code: 'stdioNotSupported' })
      } else if (normalized === null) {
        entryIssues.push({
          name,
          code: 'unsupportedType',
          detail: typeof rawTransport === 'string' ? rawTransport : String(rawTransport),
        })
      } else {
        transport = normalized
      }
    }

    const rawUrl = rawConfig.url
    const url = typeof rawUrl === 'string' ? rawUrl.trim() : ''
    if (!url) entryIssues.push({ name, code: 'missingUrl' })

    const headers = parseHeaders(rawConfig.headers, entryIssues, name)

    let toolCallTimeoutMs: number | undefined
    const rawTimeout = rawConfig.toolCallTimeoutMs !== undefined
      ? rawConfig.toolCallTimeoutMs
      : rawConfig.timeout
    if (rawTimeout !== undefined) {
      if (typeof rawTimeout !== 'number' || !Number.isFinite(rawTimeout) || rawTimeout < 1) {
        entryIssues.push({ name, code: 'invalidField', detail: 'timeout' })
      } else {
        toolCallTimeoutMs = Math.floor(rawTimeout)
      }
    }

    const allowAppToolCalls = rawConfig.allowAppToolCalls === undefined
      ? 'allow'
      : parsePolicy(rawConfig.allowAppToolCalls, 'allowAppToolCalls', name, entryIssues)
    const allowAppMessages = parsePolicy(rawConfig.allowAppMessages, 'allowAppMessages', name, entryIssues)

    let elicitation: 'deny' | 'form' | undefined
    if (rawConfig.elicitation !== undefined) {
      if (rawConfig.elicitation === 'deny' || rawConfig.elicitation === 'form') {
        elicitation = rawConfig.elicitation
      } else {
        entryIssues.push({ name, code: 'invalidField', detail: 'elicitation' })
      }
    }

    let enableTasks: boolean | undefined
    if (rawConfig.enableTasks !== undefined) {
      if (typeof rawConfig.enableTasks === 'boolean') enableTasks = rawConfig.enableTasks
      else entryIssues.push({ name, code: 'invalidField', detail: 'enableTasks' })
    }

    let maxMessageBytes: number | undefined
    if (rawConfig.maxMessageBytes !== undefined) {
      if (
        typeof rawConfig.maxMessageBytes === 'number'
        && Number.isFinite(rawConfig.maxMessageBytes)
        && rawConfig.maxMessageBytes >= 1
      ) {
        maxMessageBytes = Math.floor(rawConfig.maxMessageBytes)
      } else {
        entryIssues.push({ name, code: 'invalidField', detail: 'maxMessageBytes' })
      }
    }

    let oauth: true | Record<string, unknown> | undefined
    if (rawConfig.oauth !== undefined) {
      if (rawConfig.oauth === true) oauth = true
      else if (isRecord(rawConfig.oauth)) oauth = rawConfig.oauth
      else entryIssues.push({ name, code: 'invalidOAuth' })
    }

    if (entryIssues.length > 0) {
      issues.push(...entryIssues)
      continue
    }

    servers.push({
      name,
      ...(displayName !== undefined ? { displayName } : {}),
      transport,
      url,
      ...(headers ? { headers } : {}),
      ...(toolCallTimeoutMs !== undefined ? { toolCallTimeoutMs } : {}),
      ...(allowAppToolCalls !== undefined ? { allowAppToolCalls } : {}),
      ...(allowAppMessages !== undefined ? { allowAppMessages } : {}),
      ...(elicitation !== undefined ? { elicitation } : {}),
      ...(enableTasks !== undefined ? { enableTasks } : {}),
      ...(maxMessageBytes !== undefined ? { maxMessageBytes } : {}),
      ...(oauth !== undefined ? { oauth } : {}),
    })
  }

  return { ok: true, servers, issues }
}

/** Convert a parsed entry into the payload accepted by `mcp-apps/servers/upsert`. */
export function toUpsertPayload(server: ImportedServerConfig): Record<string, unknown> {
  return {
    name: server.name,
    displayName: server.displayName ?? '',
    transport: server.transport,
    url: server.url,
    ...(server.headers ? { headers: server.headers } : {}),
    ...(server.toolCallTimeoutMs !== undefined ? { toolCallTimeoutMs: server.toolCallTimeoutMs } : {}),
    ...(server.allowAppToolCalls !== undefined ? { allowAppToolCalls: server.allowAppToolCalls } : {}),
    ...(server.allowAppMessages !== undefined ? { allowAppMessages: server.allowAppMessages } : {}),
    ...(server.elicitation !== undefined ? { elicitation: server.elicitation } : {}),
    ...(server.enableTasks !== undefined ? { enableTasks: server.enableTasks } : {}),
    ...(server.maxMessageBytes !== undefined ? { maxMessageBytes: server.maxMessageBytes } : {}),
    ...(server.oauth !== undefined ? { oauth: server.oauth } : {}),
  }
}
