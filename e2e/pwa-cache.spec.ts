import { expect, test } from '@playwright/test'

test('清除舊版 app cache，且解除註冊後可重新載入最新版 service worker', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByLabel('暱稱')).toBeVisible()

  await page.evaluate(async () => {
    await caches.open('english-quest-learning-v4-e2e')
  })
  await page.reload()

  await expect.poll(async () => page.evaluate(async () => caches.keys())).not.toContain('english-quest-learning-v4-e2e')

  const removedRegistrations = await page.evaluate(async () => {
    const registrations = await navigator.serviceWorker.getRegistrations()
    return Promise.all(registrations.map((registration) => registration.unregister()))
  })
  expect(removedRegistrations.length).toBeGreaterThan(0)
  expect(removedRegistrations.every(Boolean)).toBe(true)

  await page.reload()
  await expect(page.getByLabel('暱稱')).toBeVisible()
  await expect.poll(async () => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBeGreaterThan(0)
})
