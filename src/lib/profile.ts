import type { Profile, TranslationDisplayMode } from '../types'

const modes = new Set<TranslationDisplayMode>(['bilingual', 'english-then-chinese', 'english-challenge'])

export function defaultTranslationMode(grade: number): TranslationDisplayMode {
  return grade <= 2 ? 'bilingual' : 'english-then-chinese'
}

export function normalizeProfile(value: Profile | Record<string, unknown>): Profile {
  const grade = typeof value.grade === 'number' ? value.grade : 1
  return {
    ...(value as unknown as Profile),
    grade,
    translationDisplayMode: modes.has(value.translationDisplayMode as TranslationDisplayMode)
      ? value.translationDisplayMode as TranslationDisplayMode
      : defaultTranslationMode(grade),
  }
}
