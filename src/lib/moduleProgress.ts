import type { ModuleActivityType, ModulePracticeRecord, ModuleProgress } from '../types'

export function emptyModuleProgress(profileId: string): ModuleProgress {
  return {
    profileId,
    alphabetLettersCompleted: [],
    alphabetMastery: {},
    alphabetPracticeCounts: {},
    uppercaseAccuracy: 0,
    lowercaseAccuracy: 0,
    letterListeningAccuracy: 0,
    phonicsLessonsCompleted: [],
    phonicsSoundMastery: {},
    shortVowelAccuracy: 0,
    initialSoundAccuracy: 0,
    cvcBlendingAccuracy: 0,
    phonicsPracticeMinutes: 0,
    vocabularyQuizAttempts: 0, vocabularyQuizSessionsCompleted: 0, vocabularyQuizQuestionsAnswered: 0, vocabularyQuizCorrect: 0, vocabularyQuizFirstTryCorrect: 0, vocabularySpellingAttempts: 0, vocabularySpellingCorrect: 0, vocabularySpeechAttempts: 0, vocabularySpeechCorrect: 0, vocabularyHintUsage: 0, vocabularyWordStats: {}, weakWords: [],
    practiceHistory: [],
  }
}

function safeRecord(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, number] => typeof entry[1] === 'number').map(([key, score]) => [key, Math.max(0, Math.min(100, score))]))
}

function safeStrings(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string'))] : []
}

export function normalizeModuleProgress(value: Partial<ModuleProgress> & { profileId: string }): ModuleProgress {
  const empty = emptyModuleProgress(value.profileId)
  return {
    ...empty,
    ...value,
    alphabetLettersCompleted: safeStrings(value.alphabetLettersCompleted),
    alphabetMastery: safeRecord(value.alphabetMastery),
    alphabetPracticeCounts: safeRecord(value.alphabetPracticeCounts),
    phonicsLessonsCompleted: safeStrings(value.phonicsLessonsCompleted),
    phonicsSoundMastery: safeRecord(value.phonicsSoundMastery),
    uppercaseAccuracy: Math.max(0, Math.min(100, Number(value.uppercaseAccuracy) || 0)),
    lowercaseAccuracy: Math.max(0, Math.min(100, Number(value.lowercaseAccuracy) || 0)),
    letterListeningAccuracy: Math.max(0, Math.min(100, Number(value.letterListeningAccuracy) || 0)),
    shortVowelAccuracy: Math.max(0, Math.min(100, Number(value.shortVowelAccuracy) || 0)),
    initialSoundAccuracy: Math.max(0, Math.min(100, Number(value.initialSoundAccuracy) || 0)),
    cvcBlendingAccuracy: Math.max(0, Math.min(100, Number(value.cvcBlendingAccuracy) || 0)),
    phonicsPracticeMinutes: Math.max(0, Number(value.phonicsPracticeMinutes) || 0),
    practiceHistory: Array.isArray(value.practiceHistory) ? value.practiceHistory.slice(-200) : [],
  }
}

function accuracy(records: ModulePracticeRecord[], types: ModuleActivityType[]): number {
  const relevant = records.filter((record) => types.includes(record.activityType))
  const total = relevant.reduce((sum, record) => sum + record.questionCount, 0)
  const correct = relevant.reduce((sum, record) => sum + record.correctCount, 0)
  return total ? Math.round(correct / total * 100) : 0
}

export function withPracticeRecord(progress: ModuleProgress, record: ModulePracticeRecord): ModuleProgress {
  const history = [...progress.practiceHistory, record].slice(-200)
  const score = record.questionCount ? Math.round(record.correctCount / record.questionCount * 100) : 0
  const masteryKey = record.module === 'alphabet' ? 'alphabetMastery' : 'phonicsSoundMastery'
  const mastery = { ...progress[masteryKey] }
  for (const id of record.itemIds) mastery[id] = Math.round(((mastery[id] ?? score) + score) / 2)

  return normalizeModuleProgress({
    ...progress,
    [masteryKey]: mastery,
    alphabetPracticeCounts: record.module === 'alphabet'
      ? Object.fromEntries(record.itemIds.reduce((entries, id) => {
        entries.set(id, (progress.alphabetPracticeCounts[id] ?? 0) + 1)
        return entries
      }, new Map(Object.entries(progress.alphabetPracticeCounts))))
      : progress.alphabetPracticeCounts,
    uppercaseAccuracy: accuracy(history, ['uppercase-lowercase', 'find-letter']),
    lowercaseAccuracy: accuracy(history, ['uppercase-lowercase', 'find-letter']),
    letterListeningAccuracy: accuracy(history, ['listen-letter']),
    shortVowelAccuracy: accuracy(history, ['short-vowel-sort', 'sound-picture']),
    initialSoundAccuracy: accuracy(history, ['same-initial', 'q-mission']),
    cvcBlendingAccuracy: accuracy(history, ['cvc-spell', 'picture-spelling', 'listen-word']),
    phonicsPracticeMinutes: history.filter((item) => item.module === 'phonics').reduce((sum, item) => sum + item.durationSeconds, 0) / 60,
    lastAlphabetPracticeAt: record.module === 'alphabet' ? record.completedAt : progress.lastAlphabetPracticeAt,
    lastPhonicsPracticeAt: record.module === 'phonics' ? record.completedAt : progress.lastPhonicsPracticeAt,
    practiceHistory: history,
  })
}

export interface VocabularyQuestionProgressInput { wordId: string; mode: 'spelling' | 'speech'; correct: boolean; firstTryCorrect: boolean; hintCount: number; completedAt?: string }
export function updateVocabularyQuestionProgress(progress: ModuleProgress, input: VocabularyQuestionProgressInput): ModuleProgress {
  const previous = progress.vocabularyWordStats[input.wordId] ?? { wordId: input.wordId, attempts: 0, correct: 0, firstTryCorrect: 0, spellingAttempts: 0, spellingCorrect: 0, speechAttempts: 0, speechCorrect: 0, hintCount: 0, recentWrongCount: 0, weaknessScore: 0, lastPracticedAt: null }
  const spelling = input.mode === 'spelling'; const nextWrong = input.correct ? 0 : previous.recentWrongCount + 1
  const weaknessScore = Math.max(0, previous.weaknessScore + (input.correct && input.firstTryCorrect ? -1 : input.correct ? 1 : 2))
  const stat = { ...previous, attempts: previous.attempts + 1, correct: previous.correct + Number(input.correct), firstTryCorrect: previous.firstTryCorrect + Number(input.correct && input.firstTryCorrect), spellingAttempts: previous.spellingAttempts + Number(spelling), spellingCorrect: previous.spellingCorrect + Number(spelling && input.correct), speechAttempts: previous.speechAttempts + Number(!spelling), speechCorrect: previous.speechCorrect + Number(!spelling && input.correct), hintCount: previous.hintCount + Math.max(0, input.hintCount), recentWrongCount: nextWrong, weaknessScore, lastPracticedAt: input.completedAt ?? new Date().toISOString() }
  const stats = { ...progress.vocabularyWordStats, [input.wordId]: stat }
  const weakWords = Object.values(stats).filter((item) => item.weaknessScore > 0).sort((a, b) => b.weaknessScore - a.weaknessScore).map((item) => item.wordId)
  return normalizeModuleProgress({ ...progress, vocabularyQuizQuestionsAnswered: progress.vocabularyQuizQuestionsAnswered + 1, vocabularyQuizCorrect: progress.vocabularyQuizCorrect + Number(input.correct), vocabularyQuizFirstTryCorrect: progress.vocabularyQuizFirstTryCorrect + Number(input.correct && input.firstTryCorrect), vocabularySpellingAttempts: progress.vocabularySpellingAttempts + Number(spelling), vocabularySpellingCorrect: progress.vocabularySpellingCorrect + Number(spelling && input.correct), vocabularySpeechAttempts: progress.vocabularySpeechAttempts + Number(!spelling), vocabularySpeechCorrect: progress.vocabularySpeechCorrect + Number(!spelling && input.correct), vocabularyHintUsage: progress.vocabularyHintUsage + Math.max(0, input.hintCount), vocabularyWordStats: stats, weakWords, lastVocabularyQuizAt: input.completedAt ?? new Date().toISOString() })
}
export function buildVocabularyQuizSummary(progress: ModuleProgress) { return { attempts: progress.vocabularyQuizQuestionsAnswered, correct: progress.vocabularyQuizCorrect, spellingAccuracy: progress.vocabularySpellingAttempts ? Math.round(progress.vocabularySpellingCorrect / progress.vocabularySpellingAttempts * 100) : 0, speechAccuracy: progress.vocabularySpeechAttempts ? Math.round(progress.vocabularySpeechCorrect / progress.vocabularySpeechAttempts * 100) : 0, weakWords: progress.weakWords } }
