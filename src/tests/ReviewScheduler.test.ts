import { describe, expect, it } from 'vitest'
import { calculateNextReviewDate, calculateReviewPriority, getDueReviewItems, normalizeReviewItem, REVIEW_INTERVALS, selectReviewSessionItems, updateReviewResult } from '../lib/ReviewScheduler'

const now = new Date('2026-07-22T00:00:00.000Z')
const item = (sourceId = 'a', domain: 'alphabet' | 'phonics' | 'vocabulary' | 'cvc' | 'sentence' = 'alphabet') => normalizeReviewItem({ id: `${domain}:${sourceId}`, studentId: 'p1', domain, sourceId, dueAt: '2026-07-20T00:00:00.000Z', createdAt: now.toISOString(), updatedAt: now.toISOString() }, 'p1', now)

describe('ReviewScheduler', () => {
  it('uses the configured correct-answer intervals and UTC dates', () => { let value = item(); for (const interval of REVIEW_INTERVALS.slice(1)) { value = updateReviewResult(value, 'correct', now); expect(value.intervalDays).toBe(interval) }; expect(calculateNextReviewDate(item(), 'correct', now)).toBe('2026-07-23T00:00:00.000Z') })
  it('keeps hinted answers conservative and resets incorrect answers', () => { const advanced = { ...item(), successStreak: 3, intervalDays: 7 }; expect(updateReviewResult(advanced, 'hinted', now).intervalDays).toBe(7); const wrong = updateReviewResult(advanced, 'incorrect', now); expect(wrong.successStreak).toBe(0); expect(wrong.failureCount).toBe(1); expect(wrong.dueAt).toBe(now.toISOString()) })
  it('normalizes malformed values without NaN', () => { const normalized = normalizeReviewItem({ dueAt: 'bad', weaknessScore: Number.NaN, failureCount: -2 }, 'p1', now); expect(normalized.weaknessScore).toBe(0); expect(Number.isNaN(calculateReviewPriority(normalized, now))).toBe(false) })
  it('prioritizes overdue and weak items', () => { const weak = { ...item('weak'), weaknessScore: 4 }; const fresh = { ...item('fresh'), dueAt: '2026-07-22T00:00:00.000Z' }; expect(getDueReviewItems([fresh, weak], now)[0].sourceId).toBe('weak') })
  it('selects unique sources and at most three from each domain', () => { const values = ['a', 'b', 'c', 'd'].map((id) => item(id)); values.push(item('a', 'phonics')); const selected = selectReviewSessionItems(values, 10, now); expect(selected.filter((value) => value.domain === 'alphabet')).toHaveLength(3); expect(new Set(selected.map((value) => value.sourceId)).size).toBe(selected.length) })
})