import { describe, expect, it } from 'vitest'
import {
  getActiveLocale,
  resolveLocale,
  setActiveLocale,
  subscribeToLocale,
  translateIn,
  TRADITIONAL_CHINESE_LOCALE,
} from '../src/client/i18n'

describe('i18n locale resolution', () => {
  it('maps host locale ids to the shipped dictionaries', () => {
    expect(resolveLocale('en')).toBe('en')
    expect(resolveLocale('en-US')).toBe('en')
    expect(resolveLocale('zh')).toBe('zh')
    expect(resolveLocale('zh-CN')).toBe('zh')
    expect(resolveLocale('zh-Hans')).toBe('zh')
    expect(resolveLocale('zh-TW')).toBe('zh-TW')
    expect(resolveLocale('zh-Hant-HK')).toBe('zh-TW')
    expect(resolveLocale('zh_HK')).toBe('zh-TW')
  })

  it('falls back to English for unknown or empty locales', () => {
    expect(resolveLocale(undefined)).toBe('en')
    expect(resolveLocale(null)).toBe('en')
    expect(resolveLocale('')).toBe('en')
    expect(resolveLocale('fr')).toBe('en')
  })
})

describe('i18n translation', () => {
  it('returns each dictionary for the same key', () => {
    expect(translateIn('en', 'connectors.add')).toBe('+ Add')
    expect(translateIn('zh', 'connectors.add')).toBe('+ 添加')
    expect(translateIn(TRADITIONAL_CHINESE_LOCALE, 'connectors.add')).toBe('+ 新增')
  })

  it('interpolates placeholders and leaves unknown ones intact', () => {
    expect(translateIn('en', 'connectors.row.toggleTools', { name: 'hcm' })).toBe('Toggle tools for hcm')
    expect(translateIn('zh', 'connectors.row.toggleTools', { name: 'hcm' })).toBe('展开 hcm 的工具')
    expect(translateIn('en', 'connectors.row.toggleTools')).toBe('Toggle tools for {name}')
  })

  it('falls back to English when a chain entry has no dictionary', () => {
    expect(translateIn('de', 'connectors.add')).toBe('+ Add')
  })
})

describe('i18n store', () => {
  it('notifies subscribers once per effective change', () => {
    setActiveLocale('en')
    const seen: string[] = []
    const unsubscribe = subscribeToLocale(() => seen.push(getActiveLocale()))

    setActiveLocale('zh-CN')
    setActiveLocale('zh')
    setActiveLocale('zh-TW')
    unsubscribe()
    setActiveLocale('en')

    expect(seen).toEqual(['zh', TRADITIONAL_CHINESE_LOCALE])
    expect(getActiveLocale()).toBe('en')
  })
})
