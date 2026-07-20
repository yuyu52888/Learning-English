import { describe, expect, it } from 'vitest'
import { alphabetLetters } from '../data/alphabet'

describe('Alphabet A–Z 資料', () => {
  it('剛好包含不重複的 26 個英文字母', () => {
    expect(alphabetLetters).toHaveLength(26)
    expect(alphabetLetters.map((letter) => letter.uppercase).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    expect(new Set(alphabetLetters.map((letter) => letter.id)).size).toBe(26)
  })

  it('每個字母都有大小寫、繁中說明、名稱與獨立的常見聲音欄位', () => {
    for (const letter of alphabetLetters) {
      expect(letter.uppercase).toMatch(/^[A-Z]$/)
      expect(letter.lowercase).toMatch(/^[a-z]$/)
      expect(letter.explanationZhTw.length).toBeGreaterThan(8)
      expect(letter.letterNameAudioText).toContain('The letter')
      expect(letter.soundAudioText).not.toBe(letter.letterNameAudioText)
      expect(letter.primarySoundId).not.toBe(letter.letterNameAudioText)
    }
  })

  it('每個字母至少兩個完整範例且圖片 asset ID 唯一', () => {
    const assetIds: string[] = []
    for (const letter of alphabetLetters) {
      expect(letter.examples.length).toBeGreaterThanOrEqual(2)
      for (const example of letter.examples) {
        expect(example.meaningZhTw).not.toBe('')
        expect(example.audioText).toBe(example.word)
        expect(example.sentenceEn).toContain('.')
        expect(example.sentenceZhTw).not.toBe('')
        expect(example.imageAsset.alt).toContain(example.word)
        expect(example.imageAsset.assetId).not.toBe('')
        expect(example.imageAsset.visualType).toBe(example.visualType)
        assetIds.push(example.imageAsset.assetId)
      }
    }
    expect(new Set(assetIds).size).toBe(assetIds.length)
  })

  it('X 範例支援字中或字尾位置並註明不同用法', () => {
    const x = alphabetLetters.find((letter) => letter.id === 'x')
    expect(x?.examples.every((example) => ['middle', 'final'].includes(example.soundPosition))).toBe(true)
    expect(x?.explanationZhTw).toContain('字尾')
    expect(x?.additionalSoundIds.length).toBeGreaterThan(0)
  })
})
