import { useCallback, useSyncExternalStore } from 'react'
import { en, type MessageKey, type MessageVars } from './locales/en'
import { zh } from './locales/zh'
import { zhTW } from './locales/zh-TW'

/**
 * UI translations for this plugin's bundle.
 *
 * The host owns language selection (`ctx.locale`), but a slot component is a
 * plain React tree: it does not re-render when the host locale changes unless
 * something tells it to. So the bundle keeps a tiny store of its own, seeded
 * from the host locale and updated by `connectHostLocale`.
 *
 * Lookup walks the locale's fallback chain (`zh-TW` → `zh` → `en`), then falls
 * back to `en`, then to the key itself — so a missing translation degrades to
 * English instead of blank UI.
 */
export const FALLBACK_LOCALE = 'en'

/** Traditional Chinese is not built into the host, so the bundle registers it. */
export const TRADITIONAL_CHINESE_LOCALE = 'zh-TW'

const DICTIONARIES: Record<string, Record<MessageKey, string>> = {
  en,
  zh,
  'zh-TW': zhTW,
}

const FALLBACK_CHAIN: Record<string, string[]> = {
  en: [],
  zh: ['en'],
  'zh-TW': ['zh', 'en'],
}

export type Translate = (key: MessageKey, vars?: MessageVars) => string

/** Renders `{name}` placeholders; unknown placeholders stay verbatim. */
function format(template: string, vars?: MessageVars): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : whole
  )
}

/**
 * Collapses a host locale id to one we ship: `zh-CN`/`zh-Hans`/`zh-SG` → `zh`,
 * `zh-TW`/`zh-Hant`/`zh-HK` → `zh-TW`, and anything unknown to `en`.
 */
export function resolveLocale(locale: string | null | undefined): string {
  if (!locale) return FALLBACK_LOCALE
  const normalized = locale.trim().toLowerCase().replace('_', '-')
  if (normalized.startsWith('zh')) {
    if (normalized.includes('hant') || /-(tw|hk|mo)\b/.test(normalized)) return TRADITIONAL_CHINESE_LOCALE
    return 'zh'
  }
  return normalized.startsWith('en') ? 'en' : FALLBACK_LOCALE
}

export function translateIn(locale: string, key: MessageKey, vars?: MessageVars): string {
  const chain = [locale, ...(FALLBACK_CHAIN[locale] ?? [FALLBACK_LOCALE])]
  for (const candidate of chain) {
    const dict = DICTIONARIES[candidate]
    const value = dict?.[key]
    if (typeof value === 'string') return format(value, vars)
  }
  return format(en[key] ?? key, vars)
}

let activeLocale = 'en'
const listeners = new Set<() => void>()

export function getActiveLocale(): string {
  return activeLocale
}

/** Switches the rendered language; no-op when it would not change anything. */
export function setActiveLocale(locale: string | null | undefined): void {
  const next = resolveLocale(locale)
  if (next === activeLocale) return
  activeLocale = next
  for (const listener of listeners) listener()
}

export function subscribeToLocale(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function translate(key: MessageKey, vars?: MessageVars): string {
  return translateIn(activeLocale, key, vars)
}

/** Hook returning a stable `t` that re-renders on language changes. */
export function useTranslate(): Translate {
  useSyncExternalStore(subscribeToLocale, getActiveLocale, getActiveLocale)
  return useCallback<Translate>((key, vars) => translateIn(getActiveLocale(), key, vars), [])
}

/** The bits of the host `ctx.locale` service this bundle consumes. */
export interface HostLocaleLike {
  addLanguage?: (language: { id: string; label: string; fallback?: string }) => () => void
  getLocale?: () => { active: string }
  on?: (event: string, listener: () => void) => () => void
}

/**
 * Registers Traditional Chinese with the host (so it appears in
 * Settings → General → Language) and mirrors the host's active locale into the
 * store. Returns a disposer that removes both.
 */
export function connectHostLocale(locale: HostLocaleLike): () => void {
  const disposers: Array<() => void> = []

  try {
    const disposeLanguage = locale.addLanguage?.({
      id: TRADITIONAL_CHINESE_LOCALE,
      label: '繁體中文',
      fallback: 'zh',
    })
    if (typeof disposeLanguage === 'function') disposers.push(disposeLanguage)
  } catch {
    // An older host without addLanguage simply keeps the two built-ins.
  }

  try {
    const current = locale.getLocale?.()
    if (current) setActiveLocale(current.active)
  } catch {
    // ignore: keep the default locale
  }

  try {
    const unsubscribe = locale.on?.('locale/change', () => {
      try {
        const current = locale.getLocale?.()
        if (current) setActiveLocale(current.active)
      } catch {
        // ignore
      }
    })
    if (typeof unsubscribe === 'function') disposers.push(unsubscribe)
  } catch {
    // ignore
  }

  return () => {
    for (const dispose of disposers) dispose()
  }
}
