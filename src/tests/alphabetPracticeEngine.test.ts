import { describe, expect, it } from 'vitest'
import { evaluateAlphabetAnswer, generateAlphabetQuestion, generateAlphabetSession, scheduleRetryQuestion, updateAlphabetWeakness } from '../lib/AlphabetPracticeEngine'

describe('AlphabetPracticeEngine', () => {
  it('建立固定五題 session，且題目 ID 唯一', () => {
    const session = generateAlphabetSession('b')
    expect(session).toHaveLength(5)
    expect(new Set(session.map((item) => item.id)).size).toBe(5)
  })
  it('支援全部十四種題型與正確答案判定', () => {
    const types = ['letter-name-listening','letter-sound-listening','uppercase-to-lowercase','lowercase-to-uppercase','initial-sound-picture','picture-to-initial-letter','letter-order','missing-letter','confusable-letter','word-to-letter','quick-find','letter-grouping','trace-uppercase','trace-lowercase'] as const
    for (const type of types) { const question = generateAlphabetQuestion('b', type); expect(evaluateAlphabetAnswer(question, Array.isArray(question.correctAnswer) ? question.correctAnswer[0] : question.correctAnswer)).toBe(true) }
  })
  it('錯題會提高弱項並產生保留來源 ID 的 retry', () => {
    const question = generateAlphabetQuestion('b', 'confusable-letter')
    expect(updateAlphabetWeakness({}, { question, correct: false, selected: 'd', firstTry: true }).b).toBe(2)
    const retry = scheduleRetryQuestion(question)
    expect(retry.retryOfQuestionId).toBe(question.id)
    expect(retry.id).not.toBe(question.id)
  })
})