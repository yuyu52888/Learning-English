import { test, expect } from '@playwright/test'
import { completeOnboarding, finishQuestions, finishQuickQuiz } from './helpers'

test('首次建立學生、完成示範課並在重新載入後保留資料', async ({ page }) => {
  await completeOnboarding(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: /小星，你好/ })).toBeVisible()
  await expect(page.locator('#profile-select')).toHaveValue(/.+/)
})

test('進入生活場景、完成一課並增加進度', async ({ page }) => {
  await completeOnboarding(page)
  await page.getByRole('button', { name: '學習', exact: true }).click()
  await page.getByRole('button', { name: /我的家/ }).click()
  await page.locator('.scene-hotspot').first().click()
  await expect(page.locator('.scene-word-panel .word-en')).toBeVisible()
  await page.getByRole('button', { name: '開始 3 分鐘課程' }).click()
  for (let index = 0; index < 5; index += 1) await page.getByRole('button', { name: index < 4 ? '下一張單字卡' : '開始找一找' }).click()
  await finishQuestions(page, 5, /看小結算/)
  await expect(page.getByText('課程完成')).toBeVisible()
  await page.getByRole('button', { name: '回到冒險地圖' }).click()
  await page.getByRole('button', { name: '進度', exact: true }).click()
  await expect(page.getByText('詳細學習紀錄')).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(1)
})

test('完成 5 題測驗、查看結果並將錯題帶入複習', async ({ page }) => {
  await completeOnboarding(page)
  await finishQuickQuiz(page)
  await expect(page.locator('.result-score')).toHaveText(/\d\/5/)
  const reviewButton = page.getByRole('button', { name: '立即複習錯題' })
  if (await reviewButton.isVisible()) {
    await reviewButton.click()
    await expect(page.getByRole('heading', { name: /今天有 .*題需要加強/ })).toBeVisible()
    await expect(page.getByRole('button', { name: '開始複習' })).toBeVisible()
  } else {
    await expect(page.getByText('這次全部答對！')).toBeVisible()
  }
})

test('第二位學生與第一位學生的獎勵和紀錄互不混用', async ({ page }) => {
  await completeOnboarding(page, '小星')
  await finishQuickQuiz(page)
  await page.getByRole('button', { name: '回測驗選單' }).click()
  await page.getByRole('button', { name: '進度', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await page.getByRole('button', { name: '新增學生' }).click()
  await page.getByRole('dialog').getByLabel('暱稱').fill('小月')
  await page.getByRole('button', { name: '建立並切換' }).click()
  await expect(page.getByText('完成第一堂課後，這裡會出現詳細紀錄。')).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(0)
  await page.getByLabel('切換學生').selectOption({ index: 0 })
  await expect(page.locator('tbody tr')).toHaveCount(1)
})
