import { alphabetExampleByWord } from '../alphabet'
import { cvcWords } from './cvc'

export { cvcWords, cvcById } from './cvc'
export { phonicsLessons, phonicsLessonById } from './lessons'
export { consonantSounds, phonicsSounds, phonicsSoundById, shortVowelSounds } from './sounds'

export interface PhonicsWord {
  word: string
  meaningZhTw: string
  audioText: string
  sentenceEn: string
  sentenceZhTw: string
  imageAsset: {
    assetId: string
    alt: string
    visualType: import('../../types').VisualType
    glyph: string
    palette: import('../../types').LearningImageAsset['palette']
  }
}

const fromAlphabet: PhonicsWord[] = [...alphabetExampleByWord.values()].map((example) => ({
  word: example.word,
  meaningZhTw: example.meaningZhTw,
  audioText: example.audioText,
  sentenceEn: example.sentenceEn,
  sentenceZhTw: example.sentenceZhTw,
  imageAsset: example.imageAsset,
}))

const fromCvc: PhonicsWord[] = cvcWords.map((item) => ({
  word: item.word,
  meaningZhTw: item.meaningZhTw,
  audioText: item.word,
  sentenceEn: item.sentenceEn,
  sentenceZhTw: item.sentenceZhTw,
  imageAsset: item.imageAsset,
}))

export const phonicsWords = [...new Map([...fromAlphabet, ...fromCvc].map((word) => [word.word.toLowerCase(), word])).values()]
export const phonicsWordByText = new Map(phonicsWords.map((word) => [word.word.toLowerCase(), word]))

export function getPhonicsWord(word: string): PhonicsWord {
  const item = phonicsWordByText.get(word.toLowerCase())
  if (!item) throw new Error(`找不到 Phonics 範例單字：${word}`)
  return item
}
