import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { completeOnboarding } from './helpers'

test('手機、平板與桌面尺寸無水平溢出，且無嚴重無障礙問題', async ({ page }) => {
  await completeOnboarding(page)
  const sizes = [
    { width: 320, height: 568 }, { width: 360, height: 800 }, { width: 375, height: 667 },
    { width: 390, height: 844 }, { width: 412, height: 915 }, { width: 430, height: 932 },
    { width: 768, height: 1024 }, { width: 1024, height: 768 },
  ]
  for (const size of sizes) {
    await page.setViewportSize(size)
    for (const route of ['home', 'alphabet', 'phonics']) {
      await page.goto('./#/' + route)
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
      await expect(page.getByRole('navigation', { name: '主要導覽' })).toBeVisible()
    }
  }

  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('./#/alphabet')
  await page.getByRole('button', { name: '學習 A a' }).click()
  await expect(page.getByRole('heading', { name: 'A', exact: true })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.goto('./#/phonics')
  await page.getByRole('button', { name: /12 個 CVC 拼讀/ }).click()
  await expect(page.getByRole('heading', { name: '三個字母合起來' })).toBeVisible()
  await page.getByRole('button', { name: '開啟設定' }).click()
  await expect(page.getByRole('heading', { name: '設定', exact: true })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)

  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await expect(page.getByRole('button', { name: '關閉設定' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.getByRole('button', { name: '關閉設定' }).click()
  await expect(page.getByRole('button', { name: '完成這個拼讀' })).toBeVisible()
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })

  await page.setViewportSize({ width: 915, height: 412 })
  await page.goto('./#/alphabet')
  await expect(page.getByRole('button', { name: '學習 A a' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#/home')
  const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
  expect(results.violations.filter((item) => ['serious', 'critical'].includes(item.impact ?? ''))).toEqual([])
})
