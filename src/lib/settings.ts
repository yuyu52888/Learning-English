import type { AppSettings, LearningSupportMode, SpeechRate } from '../types'

export const SPEECH_RATE_OPTIONS: ReadonlyArray<{ value: SpeechRate; label: string }> = [
  { value: 0.6, label: '很慢' },
  { value: 0.75, label: '慢速' },
  { value: 0.9, label: '一般學習速度' },
  { value: 1, label: '正常速度' },
]

const rates = new Set<number>(SPEECH_RATE_OPTIONS.map((option) => option.value))
const supportModes = new Set<LearningSupportMode>(['english-first', 'bilingual', 'beginner'])

export function safeSpeechRate(value: unknown): SpeechRate {
  if (typeof value === 'number' && rates.has(value)) return value as SpeechRate
  // Version-1 values are mapped once during migration to the closest new step.
  if (value === 0.68) return 0.6
  if (value === 0.82 || value === 0.85) return 0.9
  return 0.75
}

export function normalizeSettings(value: Partial<AppSettings> | Record<string, unknown>, schemaVersion: number): AppSettings {
  const mode = supportModes.has(value.learningSupportMode as LearningSupportMode)
    ? value.learningSupportMode as LearningSupportMode
    : 'english-first'
  return {
    id: 'global',
    schemaVersion,
    activeProfileId: typeof value.activeProfileId === 'string' ? value.activeProfileId : undefined,
    speechLocale: value.speechLocale === 'en-GB' ? 'en-GB' : 'en-US',
    speechRate: safeSpeechRate(value.speechRate),
    speechEnabled: value.speechEnabled !== false,
    learningSupportMode: mode,
    largerText: value.largerText === true,
    reducedMotion: value.reducedMotion === true,
    restReminder: value.restReminder !== false,
    challengeTimer: value.challengeTimer === true,
    parentPin: typeof value.parentPin === 'string' && /^\d{4}$/.test(value.parentPin) ? value.parentPin : undefined,
    onboardingComplete: value.onboardingComplete === true,
  }
}
