import { expect, test, type Page } from '@playwright/test'
import { completeOnboarding } from './helpers'

async function installSpeechMock(page: Page) {
  await page.addInitScript(() => {
    class BrowserMockUtterance {
      lang = ''
      rate = 1
      pitch = 1
      volume = 1
      voice = null
      onstart: (() => void) | null = null
      onend: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor(public text: string) {}
    }
    const calls: Array<{ text: string; lang: string; rate: number; pitch: number; volume: number }> = []
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: BrowserMockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false,
        getVoices: () => [{ name: 'Test English', lang: 'en-US', default: true, localService: true, voiceURI: 'test-en-US' }],
        cancel: () => undefined,
        resume: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        speak: (utterance: BrowserMockUtterance) => {
          calls.push({ text: utterance.text, lang: utterance.lang, rate: utterance.rate, pitch: utterance.pitch, volume: utterance.volume })
          utterance.onstart?.()
          utterance.onend?.()
        },
      },
    })
    Object.defineProperty(window, '__speechCalls', { configurable: true, value: calls })
  })
}

async function speechCalls(page: Page) {
  return page.evaluate(() => (window as unknown as { __speechCalls: Array<{ text: string; lang: string; rate: number; pitch: number; volume: number }> }).__speechCalls)
}

test('使用者點擊後同步建立正確的英文 utterance 並呼叫 speak', async ({ page }) => {
  await installSpeechMock(page)
  await page.goto('./')
  await page.getByLabel('暱稱').fill('語音測試')
  await page.getByRole('button', { name: '下一步：測試發音' }).click()
  await page.getByRole('button', { name: /播放發音測試：Hello, explorer!/ }).click()

  const calls = await speechCalls(page)
  expect(calls).toHaveLength(1)
  expect(calls[0]).toMatchObject({ text: 'Hello, explorer!', lang: 'en-US', rate: 0.75, pitch: 1, volume: 1 })
})

test('設定頁顯示偵測語音且測試語音按鈕可直接播放', async ({ page }) => {
  await installSpeechMock(page)
  await completeOnboarding(page, '語音設定')
  await page.getByRole('button', { name: '開啟設定' }).click()
  await expect(page.getByRole('heading', { name: '語音診斷' })).toBeVisible()
  await expect(page.getByText('Test English', { exact: true })).toBeVisible()
  await expect(page.getByText('en-US', { exact: true })).toBeVisible()
  await expect(page.getByText('speaking').locator('..')).toContainText('否')
  await expect(page.getByText('paused').locator('..')).toContainText('否')

  const button = page.getByRole('button', { name: /測試英文語音：Hello! Welcome to English Quest./ })
  await expect(button).toBeEnabled()
  await button.click()

  const calls = await speechCalls(page)
  expect(calls.at(-1)).toMatchObject({ text: 'Hello! Welcome to English Quest.', lang: 'en-US', rate: 0.75, pitch: 1, volume: 1 })
})
