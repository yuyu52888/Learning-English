import type { AlphabetExample, AlphabetLetter, LearningImageAsset, VisualType } from '../../types'

export interface ExampleSeed {
  word: string
  meaning: string
  glyph: string
  sentence: string
  sentenceZh: string
  position?: AlphabetExample['soundPosition']
  visualType?: VisualType
}

export interface LetterSeed {
  letter: string
  explanation: string
  soundTip: string
  soundAudio: string
  examples: [ExampleSeed, ExampleSeed]
  additionalSounds?: string[]
  difficulty?: 1 | 2 | 3
  strokes?: string[]
}

const palettes: LearningImageAsset['palette'][] = ['green', 'yellow', 'blue', 'orange', 'purple']

function asset(assetId: string, alt: string, glyph: string, visualType: VisualType, order: number): LearningImageAsset {
  return { assetId, alt, glyph, visualType, palette: palettes[order % palettes.length] }
}

export function buildLetter(seed: LetterSeed, order: number): AlphabetLetter {
  const uppercase = seed.letter.toUpperCase()
  const lowercase = seed.letter.toLowerCase()
  const examples = seed.examples.map((item, index): AlphabetExample => {
    const id = `alphabet-${lowercase}-${item.word.toLowerCase().replaceAll(' ', '-')}`
    const visualType = item.visualType ?? 'object'
    return {
      id,
      word: item.word,
      meaningZhTw: item.meaning,
      imageAsset: asset(`${id}-visual`, `${item.word}：${item.meaning}的可愛學習圖`, item.glyph, visualType, order + index),
      audioText: item.word,
      sentenceEn: item.sentence,
      sentenceZhTw: item.sentenceZh,
      soundPosition: item.position ?? 'initial',
      visualType,
      pronunciation: { locale: 'en-US', kk: '/' + item.word.toLowerCase() + '/', syllables: [item.word.toLowerCase()], notesZhTw: 'KK 音標以常見美式發音為參考。' },
    }
  })
  return {
    id: lowercase,
    uppercase,
    lowercase,
    letterName: uppercase,
    letterNameAudioText: `The letter ${uppercase}.`,
    primarySoundId: `sound-${lowercase}`,
    additionalSoundIds: seed.additionalSounds ?? [],
    explanationZhTw: seed.explanation,
    soundTipZhTw: seed.soundTip,
    soundAudioText: seed.soundAudio,
    examples,
    imageAsset: asset(`alphabet-letter-${lowercase}-visual`, `${uppercase} ${lowercase} 字母學習卡`, uppercase, 'concept', order),
    strokeGuide: seed.strokes ?? [`先看著箭頭寫大寫 ${uppercase}`, `再沿著虛線寫小寫 ${lowercase}`],
    difficulty: seed.difficulty ?? 1,
    lessonOrder: order,
    pronunciation: { locale: 'en-US', kk: '/' + uppercase + '/', syllables: [uppercase], notesZhTw: '這是字母名稱的常見美式發音。' },
  }
}
