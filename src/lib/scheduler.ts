import type { WordProgress } from '../types'

export const REVIEW_INTERVAL_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 } as const

function addDays(isoDate: string, days: number): string {
  const date = new Date(isoDate)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

export function initialWordProgress(profileId: string, vocabularyId: string): WordProgress {
  return {
    profileId,
    vocabularyId,
    box: 1,
    correctCount: 0,
    wrongCount: 0,
    consecutiveCorrect: 0,
    recentResults: [],
  }
}

export function isMastered(progress: WordProgress): boolean {
  return progress.box === 5 && progress.correctCount >= 5 && progress.recentResults.slice(-3).every(Boolean) && progress.recentResults.length >= 3
}

export function applyAnswer(progress: WordProgress, correct: boolean, now = new Date().toISOString()): WordProgress {
  const box = correct ? (Math.min(5, progress.box + 1) as WordProgress['box']) : 1
  const recentResults = [...progress.recentResults, correct].slice(-3)
  const updated: WordProgress = {
    ...progress,
    box,
    correctCount: progress.correctCount + (correct ? 1 : 0),
    wrongCount: progress.wrongCount + (correct ? 0 : 1),
    consecutiveCorrect: correct ? progress.consecutiveCorrect + 1 : 0,
    recentResults,
    lastSeenAt: now,
    nextReviewAt: addDays(now, REVIEW_INTERVAL_DAYS[box]),
    masteredAt: undefined,
  }
  return { ...updated, masteredAt: isMastered(updated) ? progress.masteredAt ?? now : undefined }
}

export function isDue(progress: WordProgress, now = new Date().toISOString()): boolean {
  return Boolean(progress.nextReviewAt && new Date(progress.nextReviewAt).getTime() <= new Date(now).getTime())
}
