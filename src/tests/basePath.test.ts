import { describe, expect, it } from 'vitest'
import { getBasePath } from '../lib/basePath'

describe('GitHub Pages base path', () => {
  it('本機開發使用根路徑', () => expect(getBasePath()).toBe('/'))
  it('從 GITHUB_REPOSITORY 推導 repository 子路徑', () => expect(getBasePath('eason/english-quest-pwa')).toBe('/english-quest-pwa/'))
  it('忽略不完整的 repository 值', () => expect(getBasePath('invalid')).toBe('/'))
})
