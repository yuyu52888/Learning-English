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
    const calls: Array<{ text: string; lang: string; rate: number; volume: number }> = []
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false, speaking: false, pending: false,
        getVoices: () => [{ name: 'Local Test English', lang: 'en-US', default: true, localService: true, voiceURI: 'local-test' }],
        cancel: () => undefined, resume: () => undefined,
        addEventListener: () => undefined, removeEventListener: () => undefined,
        speak: (utterance: MockUtterance) => {
          calls.push({ text: utterance.text, lang: utterance.lang, rate: utterance.rate, volume: utterance.volume })
          utterance.onstart?.(); utterance.onend?.()
        },
      },
    })
    Object.defineProperty(window, '__phase2SpeechCalls', { configurable: true, value: calls })
  })
}

test('語速會保存，所有測試語音使用所選速度', async ({ page }) => {
  await installSpeechRecorder(page)
  await completeOnboarding(page, '語速測試員')
  await page.getByRole('button', { name: '開啟設定' }).click()
  await page.getByRole('button', { name: /0\.6×.*很慢/ }).click()
  await page.getByRole('button', { name: '試聽英文語音' }).click()
  const calls = await page.evaluate(() => (window as unknown as { __phase2SpeechCalls: Array<{ text: string; lang: string; rate: number; volume: number }> }).__phase2SpeechCalls)
  expect(calls.at(-1)).toEqual({ text: 'Hello! Welcome to English Quest. Let’s learn English together.', lang: 'en-US', rate: 0.6, volume: 1 })

  await page.getByRole('button', { name: '關閉設定' }).click()
  await page.reload()
  await page.getByRole('button', { name: '開啟設定' }).click()
  await expect(page.getByRole('button', { name: /0\.6×.*很慢/ })).toHaveAttribute('aria-pressed', 'true')
})

test('完成三回合生活情境並寫入情境進度', async ({ page }) => {
  await completeOnboarding(page, '情境測試員')
  await page.getByRole('button', { name: '學習', exact: true }).click()
  await page.getByRole('button', { name: '情境對話' }).click()
  await page.getByRole('button', { name: /在教室打招呼/ }).click()
  for (const [reply, next] of [
    ['Good morning! My name is Mia.', '繼續對話'],
    ['I am happy, thank you.', '繼續對話'],
    ['Yes, thank you!', '完成情境'],
  ] as const) {
    await page.getByRole('button', { name: reply, exact: true }).click()
    await expect(page.locator('.feedback.correct')).toBeVisible()
    await page.getByRole('button', { name: next, exact: true }).click()
  }
  await expect(page.getByText('情境完成')).toBeVisible()
  await page.getByRole('button', { name: '進度', exact: true }).click()
  await expect(page.getByText(/情境 1 次/)).toBeVisible()
  await expect(page.getByText('情境對話', { exact: true }).first()).toBeVisible()
})

test('圖片配對支援觸控式先選單字再選圖片', async ({ page }) => {
  await completeOnboarding(page, '配對測試員')
  await page.getByRole('button', { name: '學習', exact: true }).click()
  await page.getByRole('button', { name: '小遊戲' }).click()
  await page.getByRole('button', { name: /圖片配對/ }).click()
  const words = await page.getByRole('button', { name: /^配對單字 / }).allTextContents()
  expect(words).toHaveLength(4)
  for (const word of words) {
    await page.getByRole('button', { name: `配對單字 ${word}` }).click()
    await page.getByRole('button', { name: `圖片 ${word}` }).click()
  }
  await expect(page.getByText('任務完成')).toBeVisible()
})

test('快速測驗輪替五種題型，中文只在要求提示後出現', async ({ page }) => {
  await installSpeechRecorder(page)
  await completeOnboarding(page, '題型測試員')
  await page.getByRole('button', { name: '測驗', exact: true }).click()
  await page.getByRole('button', { name: '開始 5 題測驗' }).click()
  const types = new Set<string>()
  for (let index = 0; index < 5; index += 1) {
    const label = await page.locator('.activity-shell > .eyebrow').textContent()
    types.add(label?.split('·').at(-1)?.trim() ?? '')
    if (index === 0) {
      await expect(page.getByText(/中文提示：/)).toHaveCount(0)
      await page.getByRole('button', { name: '需要提示' }).click()
      await page.getByRole('button', { name: '需要提示' }).click()
      await expect(page.getByText(/中文提示：/)).toBeVisible()
    }
    if (index === 1) {
      await page.getByRole('button', { name: '重播聽力題' }).click()
      await expect.poll(async () => page.evaluate(() => (window as unknown as { __phase2SpeechCalls: unknown[] }).__phase2SpeechCalls.length)).toBeGreaterThan(0)
    }
    await answerCurrentQuestion(page)
    await expect(page.locator('.feedback')).toBeVisible()
    await page.locator('.feedback .primary-button').click()
  }
  expect(types.size).toBe(5)
  await expect(page.getByText('測驗完成')).toBeVisible()
})
