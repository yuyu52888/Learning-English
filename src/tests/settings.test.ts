import { describe, expect, it } from 'vitest'
import { normalizeSettings, safeSpeechRate } from '../lib/settings'

describe('第二階段設定 migration', () => {
  it('新安裝預設速度為 0.75 且預設 English first', () => {
    const settings = normalizeSettings({}, 2)
    expect(settings.speechRate).toBe(0.75)
    expect(settings.learningSupportMode).toBe('english-first')
  })

  it('舊語速會映射到新四段值，不合法值回復安全預設', () => {
    expect(safeSpeechRate(0.68)).toBe(0.6)
    expect(safeSpeechRate(0.82)).toBe(0.9)
    expect(safeSpeechRate(0.85)).toBe(0.9)
    expect(safeSpeechRate(0)).toBe(0.75)
    expect(safeSpeechRate(4)).toBe(0.75)
  })
})
