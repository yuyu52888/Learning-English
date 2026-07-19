import { alphabetLettersAM } from './letters-a-m'
import { alphabetLettersNZ } from './letters-n-z'

export const alphabetLetters = [...alphabetLettersAM, ...alphabetLettersNZ]
export const alphabetById = new Map(alphabetLetters.map((letter) => [letter.id, letter]))
export const alphabetExamples = alphabetLetters.flatMap((letter) => letter.examples)
export const alphabetExampleByWord = new Map(alphabetExamples.map((example) => [example.word.toLowerCase(), example]))

export function alphabetNeighbors(id: string) {
  const index = alphabetLetters.findIndex((letter) => letter.id === id)
  return {
    previous: index > 0 ? alphabetLetters[index - 1] : undefined,
    next: index >= 0 && index < alphabetLetters.length - 1 ? alphabetLetters[index + 1] : undefined,
  }
}
