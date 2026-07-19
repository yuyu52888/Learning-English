import { beforeEach, describe, expect, it } from 'vitest'
import { clearDatabaseForTests, createProfile, getProgress, recordWordAnswer } from '../lib/db'

describe('IndexedDB 學生資料隔離', () => {
  beforeEach(async () => { await clearDatabaseForTests() })

  it('錯題回到 Box 1 且只寫入目前學生', async () => {
    const first = await createProfile({ nickname: '小星', avatar: 'fox', grade: 3 })
    const second = await createProfile({ nickname: '小月', avatar: 'owl', grade: 4 })
    const result = await recordWordAnswer(first.id, 'food-01-apple', false, '2026-07-18T00:00:00.000Z')
    expect(result.box).toBe(1)
    expect(result.wrongCount).toBe(1)
    expect(await getProgress(first.id)).toHaveLength(1)
    expect(await getProgress(second.id)).toHaveLength(0)
  })
})
