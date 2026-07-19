import { describe, expect, it } from 'vitest'
import { alphabetById } from '../data/alphabet'
import { consonantSounds, cvcWords, getPhonicsWord, phonicsLessons, phonicsSounds, shortVowelSounds } from '../data/phonics'

describe('Phonics 教學資料', () => {
  it('五個短母音包含指定的生活單字', () => {
    const expected = {
      'short-a': ['apple', 'ant', 'cat'],
      'short-e': ['egg', 'bed', 'pen'],
      'short-i': ['igloo', 'fish', 'pig'],
      'short-o': ['octopus', 'dog', 'box'],
      'short-u': ['umbrella', 'sun', 'cup'],
    }
    expect(shortVowelSounds).toHaveLength(5)
    for (const sound of shortVowelSounds) {
      expect(sound.exampleWordIds).toEqual(expected[sound.id as keyof typeof expected])
      sound.exampleWordIds.forEach((word) => expect(getPhonicsWord(word).meaningZhTw).not.toBe(''))
    }
  })

  it('包含 21 個指定常見子音且每個音至少兩個範例', () => {
    expect(consonantSounds.map((sound) => sound.letterIds[0]).join('')).toBe('bcdfghjklmnpqrstvwxyz')
    for (const sound of phonicsSounds) {
      expect(sound.exampleWordIds.length).toBeGreaterThanOrEqual(2)
      sound.exampleWordIds.forEach((word) => expect(() => getPhonicsWord(word)).not.toThrow())
      expect(sound.phonemeAudioPath).not.toBe(sound.audioText)
      expect(sound.phonemeAudioPath).not.toBe(alphabetById.get(sound.letterIds[0])?.letterNameAudioText)
    }
  })

  it('至少 12 個 CVC 單字且都可拆成合法三個字母', () => {
    expect(cvcWords.length).toBeGreaterThanOrEqual(12)
    expect(cvcWords.map((word) => word.word)).toEqual(expect.arrayContaining(['cat', 'bat', 'map', 'bed', 'pen', 'pig', 'sit', 'dog', 'box', 'sun', 'cup', 'bus']))
    for (const word of cvcWords) {
      expect(word.letters).toHaveLength(3)
      expect(word.letters.join('')).toBe(word.word)
      expect(word.letters.every((letter) => /^[a-z]$/.test(letter))).toBe(true)
    }
  })

  it('六階段課程都有目標、活動、獎勵與可解析的 sound', () => {
    expect(phonicsLessons.map((lesson) => lesson.stage)).toEqual([1, 2, 3, 4, 5, 6])
    for (const lesson of phonicsLessons) {
      expect(lesson.learningGoals.length).toBeGreaterThan(0)
      expect(lesson.activityTypes.length).toBeGreaterThan(0)
      expect(lesson.reward.stars).toBeGreaterThan(0)
      expect(lesson.soundIds.every((id) => phonicsSounds.some((sound) => sound.id === id))).toBe(true)
    }
  })
})
