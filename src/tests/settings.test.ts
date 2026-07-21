import { describe, expect, it } from 'vitest'
import { normalizeSettings, safeSpeechRate } from '../lib/settings'

describe('第二階段設定 migration', () => {
  it('新安裝預設速度為 0.5 且預設 English first', () => {
    const settings = normalizeSettings({}, 2)
    expect(settings.speechRate).toBe(0.5)
    expect(settings.speechVolume).toBe(1)
    expect(settings.voiceSelectionMode).toBe('auto')
    expect(settings.learningSupportMode).toBe('english-first')
  })

  it('舊語速會映射到新四段值，不合法值回復安全預設', () => {
    expect(safeSpeechRate(0.68)).toBe(0.5)
    expect(safeSpeechRate(0.82)).toBe(0.7)
    expect(safeSpeechRate(0.85)).toBe(0.7)
    expect(safeSpeechRate(0)).toBe(0.5)
    expect(safeSpeechRate(4)).toBe(0.5)
  })

  it('舊版只有 speechRate 時安全補值，手動 voice 使用穩定 key 並支援 en-AU', () => {
    const migrated = normalizeSettings({ speechRate: 0.75 }, 4)
    expect(migrated).toMatchObject({ speechVolume: 1, voiceSelectionMode: 'auto', speechLocale: 'en-US' })

    const manual = normalizeSettings({
      speechLocale: 'en-AU',
      speechVolume: 0.4,
      voiceSelectionMode: 'manual',
      selectedEnglishVoiceId: 'Karen|en-au|local',
      selectedEnglishVoiceName: 'Karen',
      selectedEnglishVoiceLang: 'en-AU',
    }, 4)
    expect(manual).toMatchObject({ speechLocale: 'en-AU', speechVolume: 0.4, voiceSelectionMode: 'manual', selectedEnglishVoiceName: 'Karen' })
  })
})


it('KK 音標設定預設開啟，並保留關閉值', () => {
  expect(normalizeSettings({}, 5).kkDisplayEnabled).toBe(true)
  expect(normalizeSettings({ kkDisplayEnabled: false }, 5).kkDisplayEnabled).toBe(false)
})
