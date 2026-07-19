import { test, expect } from '@playwright/test'
import { completeOnboarding } from './helpers'

test('主要頁面沒有未處理的 console 或 page error', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', (error) => errors.push(error.message))
  await completeOnboarding(page)
  for (const label of ['學習', '複習', '測驗', '進度', '首頁']) {
    await page.getByRole('button', { name: label, exact: true }).click()
    await page.waitForTimeout(50)
  }
  expect(errors).toEqual([])
})
