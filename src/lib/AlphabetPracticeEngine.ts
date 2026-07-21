import { alphabetLetters } from '../data/alphabet'

export type AlphabetQuestionType = 'letter-name-listening' | 'letter-sound-listening' | 'uppercase-to-lowercase' | 'lowercase-to-uppercase' | 'initial-sound-picture' | 'picture-to-initial-letter' | 'letter-order' | 'missing-letter' | 'confusable-letter' | 'word-to-letter' | 'quick-find' | 'letter-grouping' | 'trace-uppercase' | 'trace-lowercase'
export interface AlphabetAnswerOption { id: string; label: string; imageId?: string }
export interface AlphabetQuestion { id: string; type: AlphabetQuestionType; targetLetterId: string; promptZhTw: string; spokenPrompt?: string; options?: AlphabetAnswerOption[]; correctAnswer: string | string[]; retryOfQuestionId?: string; difficulty: number; skillTags: string[]; visualAssetIds?: string[] }
export interface AlphabetPracticeResult { question: AlphabetQuestion; correct: boolean; selected: string; firstTry: boolean }

const types: AlphabetQuestionType[] = ['letter-name-listening', 'letter-sound-listening', 'uppercase-to-lowercase', 'lowercase-to-uppercase', 'initial-sound-picture', 'picture-to-initial-letter', 'letter-order', 'missing-letter', 'confusable-letter', 'word-to-letter', 'quick-find', 'letter-grouping', 'trace-uppercase', 'trace-lowercase']
const confusables: Record<string, string[]> = { b: ['d', 'p', 'q'], d: ['b', 'p', 'q'], p: ['b', 'd', 'q'], q: ['b', 'd', 'p'], m: ['n', 'w'], n: ['m', 'h'], u: ['v'], v: ['u', 'y'], i: ['l', 'j'], l: ['i', 't'] }
const letterAt = (id: string) => alphabetLetters.find((item) => item.id === id) ?? alphabetLetters[0]
const optionLetters = (targetId: string, count = 4) => {
  const target = letterAt(targetId)
  const ids = [target.id, ...(confusables[target.id] ?? []), ...alphabetLetters.map((item) => item.id)].filter((id, index, all) => all.indexOf(id) === index).slice(0, count)
  return ids.map((id) => ({ id, label: letterAt(id).uppercase }))
}

export function generateAlphabetQuestion(targetLetterId: string, type: AlphabetQuestionType, seed = 0): AlphabetQuestion {
  const target = letterAt(targetLetterId)
  const index = alphabetLetters.findIndex((item) => item.id === target.id)
  const word = target.examples[0]
  const options = optionLetters(target.id).map((option) => ({ ...option, label: type === 'uppercase-to-lowercase' ? letterAt(option.id).lowercase : option.label }))
  const base = { id: `${type}-${target.id}-${seed}`, type, targetLetterId: target.id, difficulty: type.includes('confusable') ? 2 : 1, skillTags: [type], options }
  if (type === 'letter-name-listening') return { ...base, promptZhTw: '聽字母名稱，選出正確字母。', spokenPrompt: target.letterNameAudioText, correctAnswer: target.id }
  if (type === 'letter-sound-listening') return { ...base, promptZhTw: '聽開頭音，選出正確字母。', spokenPrompt: target.soundAudioText, correctAnswer: target.id }
  if (type === 'uppercase-to-lowercase') return { ...base, promptZhTw: `選出大寫 ${target.uppercase} 的小寫字母。`, correctAnswer: target.id }
  if (type === 'lowercase-to-uppercase') return { ...base, promptZhTw: `選出小寫 ${target.lowercase} 的大寫字母。`, correctAnswer: target.id }
  if (type === 'initial-sound-picture') return { ...base, promptZhTw: `哪一張圖的開頭是 ${target.uppercase}？`, options: optionLetters(target.id).map((item) => ({ id: item.id, label: letterAt(item.id).examples[0].word, imageId: letterAt(item.id).examples[0].imageAsset.assetId })), correctAnswer: target.id, visualAssetIds: [word.imageAsset.assetId] }
  if (type === 'picture-to-initial-letter' || type === 'word-to-letter') return { ...base, promptZhTw: `${word.word} 的開頭是哪個字母？`, correctAnswer: target.id, visualAssetIds: [word.imageAsset.assetId] }
  if (type === 'letter-order' || type === 'missing-letter') return { ...base, promptZhTw: `哪個字母接在 ${alphabetLetters[Math.max(0, index - 1)].uppercase} 後面？`, correctAnswer: target.id }
  if (type === 'confusable-letter') return { ...base, promptZhTw: `找出字母 ${target.lowercase}。`, options: optionLetters(target.id), correctAnswer: target.id }
  if (type === 'quick-find') return { ...base, promptZhTw: `快速找出 ${target.uppercase}。`, correctAnswer: target.id }
  if (type === 'letter-grouping') return { ...base, promptZhTw: `選出和 ${target.uppercase} 同一組的大寫字母。`, correctAnswer: target.id }
  return { ...base, promptZhTw: `沿著虛線描寫 ${type === 'trace-uppercase' ? target.uppercase : target.lowercase}。`, options: [{ id: 'done', label: '我完成描寫了' }], correctAnswer: 'done' }
}

export function generateAlphabetSession(initialLetterId: string, weakLetters: Record<string, number> = {}): AlphabetQuestion[] {
  const targetIds = [initialLetterId, ...Object.entries(weakLetters).sort((a, b) => b[1] - a[1]).map(([id]) => id), ...alphabetLetters.map((item) => item.id)].filter((id, index, all) => alphabetLetters.some((letter) => letter.id === id) && all.indexOf(id) === index)
  return types.slice(0, 5).map((type, index) => generateAlphabetQuestion(targetIds[index] ?? initialLetterId, type, index))
}
export function evaluateAlphabetAnswer(question: AlphabetQuestion, answer: string): boolean { return Array.isArray(question.correctAnswer) ? question.correctAnswer.includes(answer) : question.correctAnswer === answer }
export function updateAlphabetWeakness(current: Record<string, number>, result: AlphabetPracticeResult): Record<string, number> { const score = current[result.question.targetLetterId] ?? 0; return { ...current, [result.question.targetLetterId]: Math.max(0, score + (result.correct && result.firstTry ? -1 : result.correct ? 1 : 2)) } }
export function scheduleRetryQuestion(question: AlphabetQuestion): AlphabetQuestion { return { ...question, id: `${question.id}-retry`, retryOfQuestionId: question.id, difficulty: question.difficulty + 1 } }