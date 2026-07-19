import { test, expect } from '@playwright/test'
import { completeOnboarding, finishQuickQuiz } from './helpers'

test('JSON 匯出、重設與匯入可還原紀錄', async ({ page }, testInfo) => {
  await completeOnboarding(page)
  await finishQuickQuiz(page)
  await page.getByRole('button', { name: '回測驗選單' }).click()
  await page.getByRole('button', { name: '開啟設定' }).click()
  await page.getByRole('button', { name: '進入管理模式' }).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: /匯出 JSON 備份/ }).click()
  const download = await downloadPromise
  const backupPath = testInfo.outputPath('backup.json')
  await download.saveAs(backupPath)
  await page.getByRole('button', { name: /重設目前進度/ }).click()
  await page.getByRole('button', { name: '確認重設' }).click()
  await expect(page.getByRole('status')).toContainText('已重設')
  await page.locator('input[type="file"]').setInputFiles(backupPath)
  await expect(page.getByRole('status')).toContainText('資料已安全還原')
  await page.getByRole('button', { name: '關閉設定' }).click()
  await page.getByRole('button', { name: '進度', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(1)
})

test('manifest、service worker 與子路徑離線重新開啟', async ({ page, context }) => {
  await completeOnboarding(page)
  const manifestUrl = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(manifestUrl).toContain('/english-quest-pwa/')
  const registration = await page.evaluate(async () => {
    const ready = await navigator.serviceWorker.ready
    return { scope: ready.scope, script: ready.active?.scriptURL }
  })
  expect(registration.scope).toContain('/english-quest-pwa/')
  expect(registration.script).toContain('/english-quest-pwa/')
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('目前離線')).toBeVisible()
  await expect(page.getByRole('heading', { name: /小星，你好/ })).toBeVisible()
})
