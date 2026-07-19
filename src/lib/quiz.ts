import { themes } from '../data/themes'
import type { QuizQuestion, QuizType, SkillArea, TextChoice, VocabularyItem } from '../types'

export const QUIZ_TYPES: QuizType[] = [
  'image-word', 'listen-image', 'listen-word', 'word-image', 'matching',
  'sentence-order', 'sentence-fill', 'scene-sentence', 'natural-response', 'image-true-false',
  'classify', 'dialogue-choice', 'image-sentence', 'listen-scene', 'misplaced-word',
]

export function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

function choicesFor(target: VocabularyItem, pool: VocabularyItem[], random: () => number): string[] {
  const sameKind = pool.filter((item) => item.id !== target.id && item.themeId === target.themeId && item.partOfSpeech === target.partOfSpeech)
  const sameTheme = pool.filter((item) => item.id !== target.id && item.themeId === target.themeId && !sameKind.includes(item))
  const others = pool.filter((item) => item.id !== target.id && item.themeId !== target.themeId && item.partOfSpeech === target.partOfSpeech)
  const remaining = pool.filter((item) => item.id !== target.id && !sameKind.includes(item) && !sameTheme.includes(item) && !others.includes(item))
  const candidates = shuffle([...sameKind, ...sameTheme, ...others, ...remaining], random)
  const seenWords = new Set([target.word.toLowerCase()])
  const choices = [target.id]
  for (const candidate of candidates) {
    if (seenWords.has(candidate.word.toLowerCase())) continue
    choices.push(candidate.id)
    seenWords.add(candidate.word.toLowerCase())
    if (choices.length === 4) break
  }
  return shuffle(choices, random)
}

function sentenceChoices(target: VocabularyItem, optionItems: VocabularyItem[], random: () => number): TextChoice[] {
  return shuffle(optionItems.map((item) => ({
    id: item.id,
    text: item.examples[1]?.text ?? item.exampleEn,
    zhTW: item.examples[1]?.zhTW ?? item.exampleZhTW,
    correct: item.id === target.id,
    audioText: item.examples[1]?.audioText ?? item.exampleEn,
  })), random)
}

function naturalChoices(target: VocabularyItem, optionItems: VocabularyItem[], random: () => number): TextChoice[] {
  const choices: TextChoice[] = [
    { id: target.id, text: `Yes, I can help with ${target.word}.`, zhTW: `可以，我能幫忙處理${target.contextMeaningZhTw}。`, correct: true },
    ...optionItems.filter((item) => item.id !== target.id).slice(0, 3).map((item) => ({ id: item.id, text: `I need ${item.word} right now.`, zhTW: `我現在需要${item.contextMeaningZhTw}。`, correct: false })),
  ]
  return shuffle(choices, random)
}

function skillFor(type: QuizType): SkillArea {
  if (type.startsWith('listen')) return 'listening'
  if (type.includes('sentence') || type === 'misplaced-word') return 'sentence'
  if (type === 'natural-response' || type === 'dialogue-choice') return 'dialogue'
  if (type.includes('image') || type === 'scene-command') return 'image'
  return 'vocabulary'
}

function promptFor(type: QuizType, item: VocabularyItem): string {
  switch (type) {
    case 'image-word': return 'Choose the English word.'
    case 'listen-image': return 'Listen and choose the picture.'
    case 'listen-word': return 'Listen and choose the word.'
    case 'word-image': return `Find the picture for “${item.word}”.`
    case 'matching': return 'Match the word and picture.'
    case 'sentence-order': return 'Put the words in order.'
    case 'sentence-fill': return item.exampleEn.replace(new RegExp(item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '_____')
    case 'scene-sentence': return 'Choose the sentence that fits the scene.'
    case 'natural-response': return `Can you help me find ${item.word}?`
    case 'image-true-false': return `Does this picture show “${item.word}”?`
    case 'classify': return `Which topic includes “${item.word}”?`
    case 'dialogue-choice': return `What can you say about ${item.word}?`
    case 'image-sentence': return 'Choose the sentence for this picture.'
    case 'listen-scene': return 'Listen and choose the matching scene.'
    case 'misplaced-word': return 'Tap the word that is in the wrong place.'
    case 'drag-scene': return `Put ${item.word} in the adventure bag.`
    case 'spelling': return `Spell “${item.word}”.`
    case 'scene-command': return `Find and tap: ${item.word}`
  }
}

function detailsFor(type: QuizType, target: VocabularyItem, optionItems: VocabularyItem[], random: () => number): Partial<QuizQuestion> {
  const sentence = target.examples[2]?.text ?? target.exampleEn
  const correctTokens = sentence.replace(/[.!?]/g, '').split(/\s+/)
  if (type === 'sentence-order') return { tokens: shuffle(correctTokens, random), correctTokens }
  if (type === 'scene-sentence' || type === 'image-sentence') return { textChoices: sentenceChoices(target, optionItems, random) }
  if (type === 'natural-response' || type === 'dialogue-choice') return { textChoices: naturalChoices(target, optionItems, random) }
  if (type === 'image-true-false') return { textChoices: [{ id: 'yes', text: 'Yes, it does.', zhTW: '是的，圖片相符。', correct: true }, { id: 'no', text: 'No, it does not.', zhTW: '不，圖片不相符。', correct: false }], statementMatches: true }
  if (type === 'classify') {
    const correct = themes.find((theme) => theme.id === target.themeId)?.titleEn ?? target.themeId
    const categories = shuffle([correct, ...themes.filter((theme) => theme.id !== target.themeId).slice(0, 3).map((theme) => theme.titleEn)], random)
    return { categories, correctCategory: correct }
  }
  if (type === 'misplaced-word') {
    const tokens = [...correctTokens]
    const misplacedIndex = Math.min(1, tokens.length - 2)
    ;[tokens[misplacedIndex], tokens[misplacedIndex + 1]] = [tokens[misplacedIndex + 1], tokens[misplacedIndex]]
    return { tokens, correctTokens, misplacedIndex }
  }
  return {}
}

function safeType(type: QuizType, speechSupported: boolean, item: VocabularyItem): QuizType {
  if (!speechSupported && (type === 'listen-image' || type === 'listen-word' || type === 'listen-scene')) return 'word-image'
  if (type === 'spelling' && !/^[a-z]{2,8}$/i.test(item.word)) return 'sentence-fill'
  return type
}

export function createQuiz(
  pool: VocabularyItem[],
  count: number,
  speechSupported = true,
  random: () => number = Math.random,
  types: QuizType[] = QUIZ_TYPES,
): QuizQuestion[] {
  if (pool.length < 4) throw new Error('建立測驗至少需要 4 個詞彙')
  if (!types.length) throw new Error('建立測驗至少需要一種題型')
  const shuffledWords = shuffle(pool, random)
  const selected: VocabularyItem[] = []
  for (let index = 0; index < count; index += 1) {
    const previousId = selected.at(-1)?.id
    const offset = index % shuffledWords.length
    const candidate = shuffledWords[offset].id === previousId ? shuffledWords[(offset + 1) % shuffledWords.length] : shuffledWords[offset]
    selected.push(candidate)
  }
  const typeOffset = 0
  return selected.map((item, index) => {
    const type = safeType(types[(index + typeOffset) % types.length], speechSupported, item)
    const optionIds = choicesFor(item, pool, random)
    const optionItems = optionIds.map((id) => pool.find((candidate) => candidate.id === id)).filter((candidate): candidate is VocabularyItem => Boolean(candidate))
    return {
      id: `question-${index + 1}-${item.id}`,
      type,
      vocabularyId: item.id,
      prompt: promptFor(type, item),
      optionIds,
      audioText: type.startsWith('listen') ? item.word : undefined,
      skillArea: skillFor(type),
      ...detailsFor(type, item, optionItems, random),
    }
  })
}

export function isCorrectQuizAnswer(question: QuizQuestion, answer: string | string[]): boolean {
  if (Array.isArray(answer)) {
    const correctTokens = question.correctTokens
    return Boolean(correctTokens) && answer.join(' ').toLowerCase() === correctTokens!.join(' ').toLowerCase()
  }
  if (question.type === 'classify') return answer === question.correctCategory
  if (question.type === 'misplaced-word') return Number(answer) === question.misplacedIndex
  if (question.textChoices) return question.textChoices.some((choice) => choice.id === answer && choice.correct)
  return answer === question.vocabularyId
}
