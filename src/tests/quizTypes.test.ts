import { describe, expect, it } from 'vitest'
import { vocabulary } from '../data/vocabulary'
import { createQuiz, isCorrectQuizAnswer, QUIZ_TYPES } from '../lib/quiz'

describe('15 種正式測驗題型', () => {
  it('能建立全部題型並避免相同單字或相同題型連續', () => {
    const questions = createQuiz(vocabulary.slice(0, 80), QUIZ_TYPES.length, true, () => 0.31)
    expect(new Set(questions.map((question) => question.type))).toEqual(new Set(QUIZ_TYPES))
    for (let index = 1; index < questions.length; index += 1) {
      expect(questions[index].vocabularyId).not.toBe(questions[index - 1].vocabularyId)
      expect(questions[index].type).not.toBe(questions[index - 1].type)
    }
  })

  it('各資料型題目均可判定正確答案', () => {
    const questions = createQuiz(vocabulary.slice(0, 80), QUIZ_TYPES.length, true, () => 0.22)
    for (const question of questions) {
      if (question.correctTokens) expect(isCorrectQuizAnswer(question, question.correctTokens)).toBe(true)
      else if (question.type === 'classify') expect(isCorrectQuizAnswer(question, question.correctCategory!)).toBe(true)
      else if (question.type === 'misplaced-word') expect(isCorrectQuizAnswer(question, String(question.misplacedIndex))).toBe(true)
      else if (question.textChoices) expect(isCorrectQuizAnswer(question, question.textChoices.find((choice) => choice.correct)!.id)).toBe(true)
      else expect(isCorrectQuizAnswer(question, question.vocabularyId)).toBe(true)
    }
  })

  it('選項打亂不會改變正確答案', () => {
    const first = createQuiz(vocabulary.slice(0, 40), 5, true, () => 0.1)
    const second = createQuiz(vocabulary.slice(0, 40), 5, true, () => 0.9)
    for (const question of [...first, ...second]) expect(question.optionIds).toContain(question.vocabularyId)
  })
})
