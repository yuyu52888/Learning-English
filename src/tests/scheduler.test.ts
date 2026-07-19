import { describe, expect, it } from 'vitest'
import { applyAnswer, initialWordProgress, isDue, isMastered } from '../lib/scheduler'

describe('Leitner 排程', () => {
  const now = '2026-07-18T00:00:00.000Z'

  it('答對升一盒並依盒數安排日期', () => {
    const updated = applyAnswer(initialWordProgress('p1', 'w1'), true, now)
    expect(updated.box).toBe(2)
    expect(updated.nextReviewAt).toBe('2026-07-19T00:00:00.000Z')
  })

  it('答錯回到第一盒並立即到期', () => {
    const progress = { ...initialWordProgress('p1', 'w1'), box: 4 as const, consecutiveCorrect: 3 }
    const updated = applyAnswer(progress, false, now)
    expect(updated.box).toBe(1)
    expect(updated.consecutiveCorrect).toBe(0)
    expect(isDue(updated, now)).toBe(true)
  })

  it('Box 5、至少答對 5 次且最近三次全對才算掌握', () => {
    const progress = { ...initialWordProgress('p1', 'w1'), box: 5 as const, correctCount: 5, recentResults: [true, true, true] }
    expect(isMastered(progress)).toBe(true)
    expect(isMastered({ ...progress, recentResults: [true, false, true] })).toBe(false)
  })
})
