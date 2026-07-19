import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { completeOnboarding } from './helpers'

test('手機、平板與桌面尺寸無水平溢出，且無嚴重無障礙問題', async ({ page }) => {
  await completeOnboarding(page)
  const sizes = [
    { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 },
    { width: 1024, height: 768 }, { width: 1366, height: 768 },
  ]
  for (const size of sizes) {
    await page.setViewportSize(size)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    await expect(page.getByRole('navigation', { name: '主要導覽' })).toBeVisible()
  }
  await page.setViewportSize({ width: 390, height: 844 })
  const results = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()
  expect(results.violations.filter((item) => ['serious', 'critical'].includes(item.impact ?? ''))).toEqual([])
})
