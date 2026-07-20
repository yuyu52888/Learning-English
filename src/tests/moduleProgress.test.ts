import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearDatabaseForTests, completeAlphabetLetter, completePhonicsLesson, createProfile, getModuleProgress,
  getProgress, recordModulePractice, recordWordAnswer,
} from '../lib/db'

describe('Alphabet／Phonics schema 4 進度', () => {
  beforeEach(async () => { await clearDatabaseForTests() })

  it('舊單字進度保留，新欄位使用安全預設值', async () => {
    const profile = await createProfile({ nickname: '小星', avatar: 'fox', grade: 2 })
    await recordWordAnswer(profile.id, 'food-01-apple', true)
    const module = await getModuleProgress(profile.id)
    expect(module.alphabetLettersCompleted).toEqual([])
    expect(module.phonicsLessonsCompleted).toEqual([])
    expect(module.shortVowelAccuracy).toBe(0)
    expect(await getProgress(profile.id)).toHaveLength(1)
  })

  it('完成字母、完成課程與練習正確率會保存', async () => {
    const profile = await createProfile({ nickname: '小月', avatar: 'owl', grade: 3 })
    await completeAlphabetLetter(profile.id, 'a')
    await recordModulePractice(profile.id, { module: 'alphabet', activityType: 'listen-letter', itemIds: ['a'], correctCount: 2, questionCount: 3, durationSeconds: 30 })
    await recordModulePractice(profile.id, { module: 'phonics', activityType: 'short-vowel-sort', itemIds: ['short-a'], correctCount: 3, questionCount: 3, durationSeconds: 60 })
    await completePhonicsLesson(profile.id, 'short-vowels', ['short-a'])
    const progress = await getModuleProgress(profile.id)
    expect(progress.alphabetLettersCompleted).toContain('a')
    expect(progress.alphabetPracticeCounts.a).toBe(1)
    expect(progress.letterListeningAccuracy).toBe(67)
    expect(progress.phonicsLessonsCompleted).toContain('short-vowels')
    expect(progress.shortVowelAccuracy).toBe(100)
    expect(progress.phonicsPracticeMinutes).toBe(1)
    expect(progress.practiceHistory).toHaveLength(2)
  })

  it('不同學生的模組進度彼此隔離', async () => {
    const first = await createProfile({ nickname: '甲', avatar: 'cat', grade: 1 })
    const second = await createProfile({ nickname: '乙', avatar: 'dog', grade: 1 })
    await completeAlphabetLetter(first.id, 'z')
    expect((await getModuleProgress(first.id)).alphabetLettersCompleted).toEqual(['z'])
    expect((await getModuleProgress(second.id)).alphabetLettersCompleted).toEqual([])
  })
})
