import { expect, test, type Page } from '@playwright/test'
import { answerCurrentQuestion, completeOnboarding } from './helpers'

async function installSpeechRecorder(page: Page) {
  await page.addInitScript(() => {
    class MockUtterance {
      lang = ''
      rate = 1
      pitch = 1
      volume = 1
      voice: SpeechSynthesisVoice | null = null
      onstart: (() => void) | null = null
      onend: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor(public text: string) {}
    }
    const calls: Array<{ text: string; rate: number; lang: string }> = []
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false, speaking: false, pending: false,
        getVoices: () => [{ name: 'English Local', lang: 'en-US', default: true, localService: true, voiceURI: 'phase3-local' }],
        cancel: () => undefined, pause: () => undefined, resume: () => undefined,
        addEventListener: () => undefined, removeEventListener: () => undefined,
        speak: (utterance: MockUtterance) => {
          calls.push({ text: utterance.text, rate: utterance.rate, lang: utterance.lang })
          utterance.onstart?.(); utterance.onend?.()
        },
      },
    })
    Object.defineProperty(window, '__phase3SpeechCalls', { configurable: true, value: calls })
  })
}

async function speechCalls(page: Page) {
  return page.evaluate(() => (window as unknown as { __phase3SpeechCalls: Array<{ text: string; rate: number; lang: string }> }).__phase3SpeechCalls)
}

test('單字卡顯示英中例句，bed 與 bedroom 使用不同類型和構圖', async ({ page }) => {
  await completeOnboarding(page, '圖卡測試員')
  await page.getByRole('button', { name: '學習', exact: true }).click()
  await page.getByRole('button', { name: /我的家/ }).click()
  await page.getByRole('button', { name: '開始 3 分鐘課程' }).click()

  await expect(page.locator('.word-en')).toHaveText('bed')
  await expect(page.locator('.word-zh')).toHaveText('床')
  await expect(page.locator('.example-zh')).not.toBeEmpty()
  const bed = await page.locator('.word-visual').evaluate((element) => ({
    asset: element.getAttribute('data-asset-id'), type: element.getAttribute('data-visual-type'), picture: element.textContent,
  }))

  for (let index = 0; index < 3; index += 1) await page.getByRole('button', { name: '下一張單字卡' }).click()
  await expect(page.locator('.word-en')).toHaveText('bedroom')
  await expect(page.locator('.word-zh')).toHaveText('臥室')
  const bedroom = await page.locator('.word-visual').evaluate((element) => ({
    asset: element.getAttribute('data-asset-id'), type: element.getAttribute('data-visual-type'), picture: element.textContent,
  }))
  expect(bed.asset).not.toBe(bedroom.asset)
  expect(bed.picture).not.toBe(bedroom.picture)
  expect(bed.type).toBe('object')
  expect(bedroom.type).toBe('place')
})

test('英中情境可在頁內改為 0.5、重播並完成三回合', async ({ page }) => {
  await installSpeechRecorder(page)
  await completeOnboarding(page, '情境雙語員')
  await page.getByRole('button', { name: '開啟設定' }).click()
  await page.getByRole('button', { name: /英中同步/ }).click()
  await page.getByRole('button', { name: '關閉設定' }).click()
  await page.getByRole('button', { name: '學習', exact: true }).click()
  await page.getByRole('button', { name: '情境對話' }).click()
  await page.getByRole('button', { name: /在教室打招呼/ }).click()

  await expect(page.getByText('早安！你叫什麼名字？')).toBeVisible()
  await page.getByRole('button', { name: /0\.5×.*慢速/ }).click()
  await page.getByRole('button', { name: /播放這一句/ }).click()
  expect((await speechCalls(page)).at(-1)).toMatchObject({ text: 'Good morning! What is your name?', rate: 0.5, lang: 'en-US' })
  await page.getByRole('button', { name: /整段播放/ }).click()
  expect((await speechCalls(page)).at(-1)?.rate).toBe(0.5)

  for (const [reply, next] of [
    ['Good morning! My name is Mia.', '繼續對話'],
    ['I am happy, thank you.', '繼續對話'],
    ['Yes, thank you!', '完成情境'],
  ] as const) {
    await page.getByRole('button', { name: new RegExp(`^${reply.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }).click()
    await expect(page.locator('.feedback.correct')).toContainText('正確答案')
    await page.getByRole('button', { name: next }).click()
  }
  await expect(page.getByText('情境完成')).toBeVisible()
})

test('測驗作答後才顯示中文，聽力可變速重播且重新載入仍保存', async ({ page }) => {
  await installSpeechRecorder(page)
  await completeOnboarding(page, '聽力測試員')
  await page.getByRole('button', { name: '測驗', exact: true }).click()
  await page.getByRole('button', { name: '開始 5 題測驗' }).click()

  let checkedListening = false
  for (let index = 0; index < 5; index += 1) {
    await expect(page.locator('.answer-explanation')).toHaveCount(0)
    if (await page.locator('.listening-controls').count()) {
      checkedListening = true
      await page.getByRole('button', { name: /0\.5×.*慢速/ }).click()
      await page.getByRole('button', { name: /重播聽力題/ }).click()
      await page.getByRole('button', { name: /重播聽力題/ }).click()
      expect((await speechCalls(page)).at(-1)?.rate).toBe(0.5)
      await expect(page.getByRole('button', { name: /重播聽力題/ })).toContainText('已播放 2 次')
    }
    await answerCurrentQuestion(page)
    await expect(page.locator('.answer-explanation')).toBeVisible()
    await expect(page.locator('.answer-explanation')).not.toBeEmpty()
    await page.locator('.feedback .primary-button').click()
  }
  expect(checkedListening).toBe(true)
  await expect(page.getByText('測驗完成')).toBeVisible()
  const storedListening = await page.evaluate(async () => new Promise<Array<Record<string, unknown>>>((resolve, reject) => {
    const request = indexedDB.open('english-quest')
    request.onsuccess = () => {
      const database = request.result
      const sessions = database.transaction('sessions').objectStore('sessions').getAll()
      sessions.onsuccess = () => {
        const quiz = sessions.result.find((session) => session.mode === '測驗')
        resolve(quiz?.listeningAnswers ?? [])
        database.close()
      }
      sessions.onerror = () => reject(sessions.error)
    }
    request.onerror = () => reject(request.error)
  }))
  expect(storedListening).toEqual(expect.arrayContaining([
    expect.objectContaining({ speechRate: 0.5, playCount: 2, replayCount: 1, changedRateDuringQuestion: true }),
  ]))
  await page.reload()
  await page.getByRole('button', { name: '開啟設定' }).click()
  await expect(page.getByRole('button', { name: /0\.5×.*慢速/ })).toHaveAttribute('aria-pressed', 'true')
})

test('schema 1 舊學生與學習進度升級到 schema 4 後仍存在', async ({ page }) => {
  await page.goto('./manifest.webmanifest')
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase('english-quest')
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('english-quest', 1)
      request.onupgradeneeded = () => {
        const database = request.result
        const profiles = database.createObjectStore('profiles', { keyPath: 'id' }); profiles.createIndex('by-created', 'createdAt')
        const progress = database.createObjectStore('wordProgress', { keyPath: ['profileId', 'vocabularyId'] }); progress.createIndex('by-profile', 'profileId'); progress.createIndex('by-review', 'nextReviewAt')
        const sessions = database.createObjectStore('sessions', { keyPath: 'id' }); sessions.createIndex('by-profile', 'profileId'); sessions.createIndex('by-completed', 'completedAt')
        database.createObjectStore('settings', { keyPath: 'id' })
        const achievements = database.createObjectStore('achievements', { keyPath: 'id' }); achievements.createIndex('by-profile', 'profileId')
        database.createObjectStore('appMeta', { keyPath: 'id' })
        profiles.add({ id: 'legacy-p1', nickname: '舊學生', avatar: 'fox', grade: 2, createdAt: '2026-07-01T00:00:00.000Z', stars: 7, coins: 9, petExperience: 3 })
        progress.add({ profileId: 'legacy-p1', vocabularyId: 'food-01-apple', box: 3, correctCount: 4, wrongCount: 1, consecutiveCorrect: 2, recentResults: [true, false, true] })
      }
      request.onsuccess = () => { request.result.close(); resolve() }
      request.onerror = () => reject(request.error)
    })
  })
  await page.goto('./')
  await expect(page.getByRole('heading', { name: /舊學生，你好/ })).toBeVisible()
  const migrated = await page.evaluate(async () => new Promise<{ mode?: string; box?: number; version: number }>((resolve, reject) => {
    const request = indexedDB.open('english-quest')
    request.onsuccess = () => {
      const database = request.result
      const tx = database.transaction(['profiles', 'wordProgress'])
      const profileRequest = tx.objectStore('profiles').get('legacy-p1')
      const progressRequest = tx.objectStore('wordProgress').get(['legacy-p1', 'food-01-apple'])
      tx.oncomplete = () => { resolve({ mode: profileRequest.result.translationDisplayMode, box: progressRequest.result.box, version: database.version }); database.close() }
      tx.onerror = () => reject(tx.error)
    }
    request.onerror = () => reject(request.error)
  }))
  expect(migrated).toEqual({ mode: 'bilingual', box: 3, version: 4 })
})
