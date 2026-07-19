import { describe, expect, it } from 'vitest'
import { themes } from '../data/themes'
import { validateVocabulary, vocabulary } from '../data/vocabulary'

describe('詞彙資料', () => {
  it('包含 480 筆完整且有效的詞彙', () => {
    expect(vocabulary).toHaveLength(480)
    expect(validateVocabulary()).toEqual([])
  })

  it('所有 ID 唯一且每主題恰有 20 筆', () => {
    expect(new Set(vocabulary.map((item) => item.id)).size).toBe(480)
    for (const theme of themes) expect(vocabulary.filter((item) => item.themeId === theme.id)).toHaveLength(20)
  })

  it('等級分配符合 A 160、B 180、C 140', () => {
    expect(vocabulary.filter((item) => item.gradeBand === 'A')).toHaveLength(160)
    expect(vocabulary.filter((item) => item.gradeBand === 'B')).toHaveLength(180)
    expect(vocabulary.filter((item) => item.gradeBand === 'C')).toHaveLength(140)
  })
})
