import { describe, expect, it } from 'vitest'
import { sessionsToCsv, validateBackupText } from '../lib/export'
import type { BackupPayload, LearningSession, Profile } from '../types'

const profile: Profile = { id: 'p1', nickname: '小星,同學', avatar: 'fox', grade: 3, translationDisplayMode: 'english-then-chinese', createdAt: '2026-07-18T00:00:00Z', stars: 0, coins: 0, petExperience: 0 }
const session: LearningSession = {
  id: 's1', profileId: 'p1', startedAt: '2026-07-18T00:00:00Z', completedAt: '2026-07-18T00:01:00Z', mode: '測驗', themeId: 'food',
  questionCount: 5, correctCount: 4, durationSeconds: 60, newWords: 1, reviewWords: 4, stars: 4, coins: 8, vocabularyIds: ['w1'], wrongVocabularyIds: ['w1'],
  listeningAnswers: [{ vocabularyId: 'w1', speechRate: 0.6, playCount: 2, replayCount: 1, changedRateDuringQuestion: true, answerCorrect: true, responseTime: 1400, hintUsed: 1 }],
}

describe('資料匯出與匯入驗證', () => {
  it('CSV 含 UTF-8 BOM 且正確跳脫逗號', () => {
    const csv = sessionsToCsv([session], [profile])
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    expect(csv).toContain('"小星,同學"')
    expect(csv).toContain('80%')
  })

  it('拒絕無效 JSON 與錯誤 schema', () => {
    expect(validateBackupText('{oops').ok).toBe(false)
    expect(validateBackupText(JSON.stringify({ schemaVersion: 999 })).ok).toBe(false)
  })

  it('接受完整版本 1 備份', () => {
    const payload: BackupPayload = {
      schemaVersion: 1, exportedAt: new Date().toISOString(), profiles: [profile], wordProgress: [], sessions: [session], settings: [], achievements: [], appMeta: [],
    }
    const checked = validateBackupText(JSON.stringify(payload))
    expect(checked.ok).toBe(true)
    if (checked.ok) expect(checked.data.sessions[0].listeningAnswers?.[0]).toEqual(session.listeningAnswers?.[0])
  })
})
