import { expect, test, type Page } from '@playwright/test'
import { completeOnboarding } from './helpers'

async function installSpeechMock(page: Page) {
  await page.addInitScript(() => {
    class MockUtterance { lang = ''; rate = 1; pitch = 1; volume = 1; voice: SpeechSynthesisVoice | null = null; onstart: (() => void) | null = null; onend: (() => void) | null = null; onerror: (() => void) | null = null; constructor(public text: string) {} }
    const utterances: MockUtterance[] = []; let cancelCount = 0
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { paused: false, speaking: false, pending: false, getVoices: () => [], addEventListener: () => undefined, removeEventListener: () => undefined, pause: () => undefined, resume: () => undefined, cancel: () => { cancelCount += 1 }, speak: (utterance: MockUtterance) => { utterances.push(utterance); utterance.onstart?.() } } })
    Object.defineProperty(window, '__sentenceSpeech', { configurable: true, value: { utterances, get cancelCount() { return cancelCount } } })
  })
}

test('SentencePlayer uses a controlled speech session and selected rate', async ({ page }) => {
  await installSpeechMock(page)
  await completeOnboarding(page, '語音測試')
  await page.goto('./#/phonics')
  await page.locator('.phonics-quick-grid button').nth(1).click()
  const player = page.locator('.sentence-player').first()
  await expect(player).toBeVisible()
  await player.locator('.sentence-player__controls button').first().click()
  await expect(player.locator('.sentence-player__tokens button.is-active')).toHaveCount(1)
  const first = await page.evaluate(() => (window as unknown as { __sentenceSpeech: { utterances: Array<{ text: string; rate: number; onend: (() => void) | null }> } }).__sentenceSpeech.utterances.at(-1))
  expect(first?.rate).toBe(0.5)
  await player.locator('.sentence-player__tokens button').nth(1).click()
  const result = await page.evaluate(() => { const speech = (window as unknown as { __sentenceSpeech: { utterances: Array<{ text: string; onend: (() => void) | null }>; cancelCount: number } }).__sentenceSpeech; return { text: speech.utterances.at(-1)?.text, cancelCount: speech.cancelCount } })
  expect(result.text).toBeTruthy()
  expect(result.cancelCount).toBeGreaterThan(0)
  await player.locator('.sentence-player__controls button').nth(2).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})
