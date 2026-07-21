import { expect, test, type Page } from '@playwright/test'
import { completeOnboarding } from './helpers'

type SettingsRecord = { activeProfileId: string }
type StoredReview = { reviewQuestionsAnswered: number; reviewItems: Array<{ id: string; failureCount: number }> }
async function seedReview(page: Page) {
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const request = indexedDB.open('english-quest', 4); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error) })
    const settings = await new Promise<SettingsRecord>((resolve, reject) => { const get = db.transaction('settings').objectStore('settings').get('global'); get.onsuccess = () => resolve(get.result as SettingsRecord); get.onerror = () => reject(get.error) })
    const now = new Date().toISOString(); const profileId = settings.activeProfileId; const tx = db.transaction('moduleProgress', 'readwrite')
    tx.objectStore('moduleProgress').put({ profileId, reviewItems: [
      { id: 'alphabet:a', studentId: profileId, domain: 'alphabet', sourceId: 'a', skillTags: [], dueAt: now, lastReviewedAt: null, intervalDays: 0, successStreak: 0, failureCount: 2, recentWrongCount: 1, weaknessScore: 3, lastResult: 'incorrect', createdAt: now, updatedAt: now },
      { id: 'vocabulary:apple', studentId: profileId, domain: 'vocabulary', sourceId: 'apple', skillTags: [], dueAt: now, lastReviewedAt: null, intervalDays: 0, successStreak: 0, failureCount: 0, recentWrongCount: 0, weaknessScore: 0, lastResult: null, createdAt: now, updatedAt: now },
    ] })
    await new Promise<void>((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error) }); db.close()
  })
}

test('階段性複習依優先順序建立短 session 並保存結果', async ({ page }) => {
  await completeOnboarding(page, 'Review E2E'); await seedReview(page); await page.goto('./#/review'); await page.reload()
  await expect(page.getByRole('heading', { name: /今天有 2 題需要加強/ })).toBeVisible()
  await page.getByRole('button', { name: '開始複習' }).click(); await expect(page.getByText('第 1 / 2 題')).toBeVisible(); await expect(page.getByRole('heading', { name: 'A' })).toBeVisible()
  await page.getByRole('button', { name: '還不會' }).click(); await expect(page.getByText('第 2 / 2 題')).toBeVisible(); await page.getByRole('button', { name: '我記得了' }).click()
  await expect(page.getByRole('heading', { name: /今天有 1 題需要加強/ })).toBeVisible()
  const result = await page.evaluate(async (): Promise<StoredReview> => { const db = await new Promise<IDBDatabase>((resolve) => { const request = indexedDB.open('english-quest', 4); request.onsuccess = () => resolve(request.result) }); const settings = await new Promise<SettingsRecord>((resolve) => { const get = db.transaction('settings').objectStore('settings').get('global'); get.onsuccess = () => resolve(get.result as SettingsRecord) }); const value = await new Promise<StoredReview>((resolve) => { const get = db.transaction('moduleProgress').objectStore('moduleProgress').get(settings.activeProfileId); get.onsuccess = () => resolve(get.result as StoredReview) }); db.close(); return value })
  expect(result.reviewQuestionsAnswered).toBe(2); expect(result.reviewItems.find((item) => item.id === 'alphabet:a')?.failureCount).toBe(3)
  await page.setViewportSize({ width: 320, height: 568 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})