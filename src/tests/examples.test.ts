import { beforeEach, describe, expect, it } from 'vitest'
import { vocabulary } from '../data/vocabulary'
import { resetExampleHistoryForTests, selectVocabularyExample } from '../data/vocabulary/examples'

function structuralSignature(text: string, target: string): string {
  return text.toLowerCase()
    .replace(target.toLowerCase(), '<word>')
    .replace(/\b(i|my|we|our|you|your|he|she|the|a|an)\b/g, '')
    .replace(/[^a-z<>]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

describe('第二階段例句資料', () => {
  beforeEach(() => resetExampleHistoryForTests())

  it('每字至少 5 句，Level A 高頻字有 8 句，且總數正確', () => {
    expect(vocabulary.every((item) => item.examples.length >= 5)).toBe(true)
    expect(vocabulary.filter((item) => item.gradeBand === 'A').every((item) => item.examples.length === 8)).toBe(true)
    expect(vocabulary.reduce((sum, item) => sum + item.examples.length, 0)).toBe(2880)
  })

  it('例句不空白、不重複，具有情境、難度、目標字與語音文字', () => {
    for (const item of vocabulary) {
      expect(new Set(item.examples.map((example) => example.text.toLowerCase())).size).toBe(item.examples.length)
      for (const example of item.examples) {
        expect(example.text.trim()).not.toBe('')
        expect(example.text.toLowerCase()).toContain(item.word.toLowerCase())
        expect(example.context.trim()).not.toBe('')
        expect([1, 2, 3]).toContain(example.difficulty)
        expect(example.audioText).toBe(example.text)
        expect(example.text.replace(/[?.!,"]/g, '').trim().split(/\s+/).length).toBeGreaterThanOrEqual(3)
        expect(example.text.replace(/[?.!,"]/g, '').trim().split(/\s+/).length).toBeLessThanOrEqual(12)
      }
    }
  })

  it('同一單字至少有 5 種真正不同的句型骨架', () => {
    for (const item of vocabulary) {
      const signatures = new Set(item.examples.map((example) => structuralSignature(example.text, item.word)))
      expect(signatures.size, item.id).toBeGreaterThanOrEqual(5)
    }
  })

  it('每個生活化例句都有非空白的臺灣繁體中文翻譯', () => {
    expect(vocabulary.every((item) => item.examples.every((example) => example.zhTW.trim().length > 0))).toBe(true)
  })

  it('短時間連續選擇不會重複同一句', () => {
    const examples = vocabulary[0].examples
    const first = selectVocabularyExample(examples, () => 0)
    const second = selectVocabularyExample(examples, () => 0)
    const third = selectVocabularyExample(examples, () => 0)
    expect(new Set([first.id, second.id, third.id]).size).toBe(3)
  })
})
