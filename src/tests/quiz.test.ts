import { describe, expect, it } from 'vitest'
import { vocabulary } from '../data/vocabulary'
import { createQuiz } from '../lib/quiz'

describe('測驗引擎', () => {
  it('選項不重複且包含正確答案', () => {
    const questions = createQuiz(vocabulary.slice(0, 40), 10, true, () => 0.42)
    for (const question of questions) {
      expect(question.optionIds).toHaveLength(4)
      expect(new Set(question.optionIds).size).toBe(4)
      expect(question.optionIds).toContain(question.vocabularyId)
    }
  })

  it('題型分配不會全部相同', () => {
    const types = new Set(createQuiz(vocabulary.slice(0, 40), 20, true, () => 0.32).map((question) => question.type))
    expect(types.size).toBeGreaterThanOrEqual(7)
  })

  it('無 TTS 時不建立聽力題', () => {
    const questions = createQuiz(vocabulary.slice(0, 40), 20, false, () => 0.25)
    expect(questions.some((question) => question.type === 'listen-image')).toBe(false)
  })
})
