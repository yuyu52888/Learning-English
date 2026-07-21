import { expect, test, type Page } from '@playwright/test'
import { completeOnboarding } from './helpers'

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
    const calls: Array<{ text: string; rate: number; lang: string; volume: number }> = []
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false, speaking: false, pending: false,
        getVoices: () => [{ name: 'English Local', lang: 'en-US', default: true, localService: true, voiceURI: 'modules-local' }],
        cancel: () => undefined, pause: () => undefined, resume: () => undefined,
        addEventListener: () => undefined, removeEventListener: () => undefined,
        speak: (utterance: MockUtterance) => {
          calls.push({ text: utterance.text, rate: utterance.rate, lang: utterance.lang, volume: utterance.volume })
          utterance.onstart?.(); utterance.onend?.()
        },
      },
    })
    Object.defineProperty(window, '__moduleSpeechCalls', { configurable: true, value: calls })
  })
}

async function speechCalls(page: Page) {
  return page.evaluate(() => (window as unknown as { __moduleSpeechCalls: Array<{ text: string; rate: number; lang: string; volume: number }> }).__moduleSpeechCalls)
}

test('首頁進入 ABC、學習 A、播放名稱和 apple 並完成大小寫配對', async ({ page }) => {
  await installSpeechRecorder(page)
  await completeOnboarding(page, '字母探險家')
  await page.getByRole('button', { name: /ABC 英文字母/ }).click()
  await expect(page).toHaveURL(/#\/alphabet$/)
  await expect(page.getByRole('button', { name: /^學習 [A-Z] [a-z]$/ })).toHaveCount(26)
  await page.getByRole('button', { name: '學習 A a' }).click()
  await page.getByRole('button', { name: /播放字母名稱：The letter A/ }).click()
  await page.getByRole('button', { name: /播放範例單字：apple/ }).click()
  expect(await speechCalls(page)).toEqual(expect.arrayContaining([
    expect.objectContaining({ text: 'The letter A.', rate: 0.5, lang: 'en-US', volume: 1 }),
    expect.objectContaining({ text: 'apple', rate: 0.5, lang: 'en-US', volume: 1 }),
  ]))
  await page.getByRole('button', { name: '開始短練習' }).click()
  await expect(page.getByRole('heading', { name: /聽字母名稱|選出大寫/ })).toBeVisible()
  for (let index = 0; index < 5; index += 1) {
    const choice = page.locator('.alphabet-practice-v2 .module-choice-grid button').first()
    await choice.click()
    if (index < 4) { await expect(choice).toBeDisabled(); await expect(choice).toBeEnabled() }
  }
  await expect(page.getByRole('heading', { name: '字母短練習完成！' })).toBeVisible()
  const stored = await page.evaluate(async () => new Promise<{ history: number; accuracy: number }>((resolve, reject) => {
    const request = indexedDB.open('english-quest')
    request.onsuccess = () => {
      const get = request.result.transaction('moduleProgress').objectStore('moduleProgress').getAll()
      get.onsuccess = () => { resolve({ history: get.result[0].practiceHistory.length, accuracy: get.result[0].uppercaseAccuracy }); request.result.close() }
      get.onerror = () => reject(get.error)
    }
    request.onerror = () => reject(request.error)
  }))
  expect(stored).toEqual({ history: 1, accuracy: 100 })
})

test('完成 short a 所在課程、CVC cat、改語速重播，重新整理仍保留', async ({ page }) => {
  await installSpeechRecorder(page)
  await completeOnboarding(page, '拼讀探險家')
  await page.getByRole('button', { name: /自然發音 Phonics/ }).click()
  await expect(page).toHaveURL(/#\/phonics$/)
  await page.getByRole('button', { name: /五個短母音/ }).click()
  await expect(page.getByRole('heading', { name: '短母音 a' })).toBeVisible()
  await page.getByRole('button', { name: /播放自然發音說明：The short A sound/ }).first().click()
  await page.getByRole('button', { name: '完成本課' }).click()
  await expect(page.getByText('第 3 階段已完成並儲存！')).toBeVisible()
  await page.getByRole('button', { name: '← Phonics 路線' }).click()
  await page.getByRole('button', { name: /12 個 CVC 拼讀/ }).click()
  await page.getByRole('button', { name: /0\.5×.*慢速/ }).click()
  await page.getByRole('button', { name: /播放完整 CVC 單字：cat/ }).click()
  expect((await speechCalls(page)).at(-1)).toMatchObject({ text: 'cat', rate: 0.5, lang: 'en-US', volume: 1 })
  await page.getByRole('button', { name: '完成這個拼讀' }).click()
  await expect(page.getByText('cat 的拼讀練習已儲存！')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: '聽聲音、找單字、練習拼讀' })).toBeVisible()
  const stored = await page.evaluate(async () => new Promise<{ lessons: string[]; activities: string[] }>((resolve, reject) => {
    const request = indexedDB.open('english-quest')
    request.onsuccess = () => {
      const get = request.result.transaction('moduleProgress').objectStore('moduleProgress').getAll()
      get.onsuccess = () => { resolve({ lessons: get.result[0].phonicsLessonsCompleted, activities: get.result[0].practiceHistory.map((item: { activityType: string }) => item.activityType) }); request.result.close() }
      get.onerror = () => reject(get.error)
    }
    request.onerror = () => reject(request.error)
  }))
  expect(stored.lessons).toContain('short-vowels')
  expect(stored.activities).toContain('cvc-spell')
  await page.getByRole('button', { name: '開啟設定' }).click()
  await expect(page.getByRole('button', { name: /0\.5×.*慢速/ })).toHaveAttribute('aria-pressed', 'true')
})

test('GitHub Pages base path、子路由重新整理、手機直向與平板橫向正常', async ({ page }) => {
  await completeOnboarding(page, '響應式探險家')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#/alphabet')
  await expect(page).toHaveURL(/\/Learning-English\/#\/alphabet$/)
  await expect(page.getByRole('heading', { name: '認識 26 個英文字母' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: '學習 A a' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto('./#/phonics')
  await expect(page.getByRole('heading', { name: '聽聲音、找單字、練習拼讀' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.goBack()
  await expect(page).toHaveURL(/#\/alphabet$/)
})
