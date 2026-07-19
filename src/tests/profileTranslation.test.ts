import { beforeEach, describe, expect, it } from 'vitest'
import { clearDatabaseForTests, createProfile, getProfiles, updateProfile } from '../lib/db'

describe('學生個別翻譯模式', () => {
  beforeEach(async () => { await clearDatabaseForTests() })

  it('低年級預設英中同步，其餘預設先英後中，且個別保存互不影響', async () => {
    const lowGrade = await createProfile({ nickname: '小安', avatar: 'fox', grade: 1 })
    const highGrade = await createProfile({ nickname: '小宇', avatar: 'owl', grade: 5 })
    expect(lowGrade.translationDisplayMode).toBe('bilingual')
    expect(highGrade.translationDisplayMode).toBe('english-then-chinese')

    await updateProfile({ ...lowGrade, translationDisplayMode: 'english-challenge' })
    const profiles = await getProfiles()
    expect(profiles.find((profile) => profile.id === lowGrade.id)?.translationDisplayMode).toBe('english-challenge')
    expect(profiles.find((profile) => profile.id === highGrade.id)?.translationDisplayMode).toBe('english-then-chinese')
  })
})
