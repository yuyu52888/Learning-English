import type { TranslationDisplayMode } from '../types'

export function shouldShowTranslation(
  mode: TranslationDisplayMode,
  translationRevealed: boolean,
  answered: boolean,
): boolean {
  if (answered || mode === 'bilingual') return true
  return mode === 'english-then-chinese' && translationRevealed
}
