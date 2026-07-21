import type { AppSettings, LearningSupportMode, SpeechLocale, SpeechRate } from '../types'

export const SPEECH_RATE_OPTIONS: ReadonlyArray<{ value: SpeechRate; label: string }> = [
  { value: 0.3, label: '極慢' },
  { value: 0.4, label: '很慢' },
  { value: 0.5, label: '慢速' },
  { value: 0.7, label: '一般學習速度' },
  { value: 0.9, label: '較快' },
  { value: 1, label: '正常速度' },
]

const rates = new Set<number>(SPEECH_RATE_OPTIONS.map((option) => option.value))
const supportModes = new Set<LearningSupportMode>(['english-first', 'bilingual', 'beginner'])
const speechLocales = new Set<SpeechLocale>(['en-US', 'en-GB', 'en-AU'])

export function safeSpeechRate(value: unknown): SpeechRate {
  if (typeof value === 'number' && rates.has(value)) return value as SpeechRate
  if (value === 0.6 || value === 0.68) return 0.5
  if (value === 0.75 || value === 0.82 || value === 0.85) return 0.7
  return 0.5
}

export function safeSpeechVolume(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1
  return Math.round(Math.min(1, Math.max(0, value)) * 10) / 10
}

function optionalVoiceText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const text = value.trim()
  return text && text.length <= 240 ? text : undefined
}

export function normalizeSettings(value: Partial<AppSettings> | Record<string, unknown>, schemaVersion: number): AppSettings {
  const mode = supportModes.has(value.learningSupportMode as LearningSupportMode)
    ? value.learningSupportMode as LearningSupportMode
    : 'english-first'
  return {
    id: 'global',
    schemaVersion,
    activeProfileId: typeof value.activeProfileId === 'string' ? value.activeProfileId : undefined,
    speechLocale: speechLocales.has(value.speechLocale as SpeechLocale) ? value.speechLocale as SpeechLocale : 'en-US',
    speechRate: safeSpeechRate(value.speechRate),
    speechVolume: safeSpeechVolume(value.speechVolume),
    voiceSelectionMode: value.voiceSelectionMode === 'manual' ? 'manual' : 'auto',
    selectedEnglishVoiceId: optionalVoiceText(value.selectedEnglishVoiceId),
    selectedEnglishVoiceName: optionalVoiceText(value.selectedEnglishVoiceName),
    selectedEnglishVoiceLang: optionalVoiceText(value.selectedEnglishVoiceLang),
    speechEnabled: value.speechEnabled !== false,
    kkDisplayEnabled: value.kkDisplayEnabled !== false,
    learningSupportMode: mode,
    largerText: value.largerText === true,
    reducedMotion: value.reducedMotion === true,
    restReminder: value.restReminder !== false,
    challengeTimer: value.challengeTimer === true,
    parentPin: typeof value.parentPin === 'string' && /^\d{4}$/.test(value.parentPin) ? value.parentPin : undefined,
    onboardingComplete: value.onboardingComplete === true,
  }
}
