import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearDatabaseForTests,
  createProfile,
  getProgress,
  getSettings,
  initializeDatabase,
  recordWordAnswer,
  saveSettings,
} from '../lib/db'
import { validateBackupText } from '../lib/export'

describe('第三版資料遷移與學習證據', () => {
  beforeEach(async () => { await clearDatabaseForTests() })

  it('新資料庫使用 schema 3、0.75 倍與 English-first', async () => {
    const settings = await initializeDatabase()
    expect(settings.schemaVersion).toBe(3)
    expect(settings.speechRate).toBe(0.75)
    expect(settings.learningSupportMode).toBe('english-first')
  })

  it('保存新語速後可重新讀取', async () => {
    const initial = await initializeDatabase()
    await saveSettings({ ...initial, speechRate: 0.6 })
    expect((await getSettings()).speechRate).toBe(0.6)
  })

  it('提示或重試答對不提升 Leitner 盒，學生資料彼此隔離', async () => {
    const first = await createProfile({ nickname: '小宇', avatar: 'fox', grade: 3 })
    const second = await createProfile({ nickname: '小安', avatar: 'owl', grade: 4 })
    const independent = await recordWordAnswer(first.id, 'food-01-apple', true, undefined, {
      firstTry: true, hintsUsed: 0, responseMs: 900, skillArea: 'vocabulary',
    })
    const hinted = await recordWordAnswer(first.id, 'food-02-banana', true, undefined, {
      firstTry: true, hintsUsed: 1, responseMs: 1600, skillArea: 'listening',
    })
    const retried = await recordWordAnswer(first.id, 'food-03-bread', true, undefined, {
      firstTry: false, hintsUsed: 0, responseMs: 2100, skillArea: 'sentence',
    })

    expect(independent.box).toBe(2)
    expect(hinted.box).toBe(1)
    expect(hinted.hintCount).toBe(1)
    expect(hinted.skillPerformance?.listening?.attempts).toBe(1)
    expect(retried.box).toBe(1)
    expect(retried.retryCorrectCount).toBe(1)
    expect(await getProgress(second.id)).toEqual([])
  })

  it('舊版 JSON 備份會補上新設定且保留原資料', () => {
    const result = validateBackupText(JSON.stringify({
      schemaVersion: 1,
      exportedAt: '2026-07-01T00:00:00.000Z',
      profiles: [{ id: 'p1', nickname: '小英', avatar: 'cat', grade: 3, createdAt: '2026-07-01T00:00:00.000Z', stars: 4, coins: 8, petExperience: 0 }],
      wordProgress: [], sessions: [], achievements: [], appMeta: [],
      settings: [{ id: 'global', schemaVersion: 1, speechLocale: 'en-US', speechRate: 0.85, speechEnabled: true, largerText: false, reducedMotion: false, restReminder: true, challengeTimer: false, onboardingComplete: true }],
    }))
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.schemaVersion).toBe(3)
      expect(result.data.profiles[0].stars).toBe(4)
      expect(result.data.settings[0].speechRate).toBe(0.9)
      expect(result.data.settings[0].learningSupportMode).toBe('english-first')
    }
  })
})
