import { beforeEach, describe, expect, it, vi } from 'vitest'
import { removeOutdatedAppCaches } from '../lib/pwa'

describe('PWA cache 更新', () => {
  const deleteCache = vi.fn(() => Promise.resolve(true))

  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: {
        keys: vi.fn(() => Promise.resolve([
          'english-quest-speech-v2-precache',
          'english-quest-speech-v3-precache',
          'english-quest-learning-v4-precache',
          'english-quest-learning-v5-precache',
          'english-quest-learning-v6-precache',
          'unrelated-cache',
        ])),
        delete: deleteCache,
      },
    })
  })

  it('刪除所有 English Quest 舊 namespace 並保留目前版本與其他網站', async () => {
    await expect(removeOutdatedAppCaches()).resolves.toEqual([
      'english-quest-speech-v2-precache',
      'english-quest-speech-v3-precache',
      'english-quest-learning-v4-precache',
      'english-quest-learning-v5-precache',
      'english-quest-learning-v6-precache',
    ])
    expect(deleteCache).toHaveBeenCalledTimes(5)
    expect(deleteCache).not.toHaveBeenCalledWith('english-quest-learning-v7-precache')
    expect(deleteCache).not.toHaveBeenCalledWith('unrelated-cache')
  })
})
