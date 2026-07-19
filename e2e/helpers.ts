import { expect, type Page } from '@playwright/test'

export async function completeOnboarding(page: Page, nickname = '小星') {
  await page.goto('./')
  await page.getByLabel('暱稱').fill(nickname)
  await page.getByRole('button', { name: '下一步：測試發音' }).click()
  await expect(page.getByRole('heading', { name: '聽聽看' })).toBeVisible()
  await page.getByRole('button', { name: '開始示範課' }).click()
  await page.getByRole('button', { name: '下一個單字' }).click()
  await page.getByRole('button', { name: '下一個單字' }).click()
  await page.getByRole('button', { name: '完成並進入首頁' }).click()
  await expect(page.getByRole('heading', { name: new RegExp(`${nickname}，你好`) })).toBeVisible()
}

export async function answerCurrentQuestion(page: Page) {
  const spelling = page.locator('.letter-bank button')
  if (await spelling.count()) {
    for (let index = 0; index < await spelling.count(); index += 1) await spelling.nth(index).click()
    await page.getByRole('button', { name: '檢查答案' }).click()
  } else if (await page.locator('.drag-options button').count()) {
    await page.locator('.drag-options button').first().click()
  } else {
    await page.locator('.quiz-choice').first().click()
  }
}

export async function finishQuestions(page: Page, count: number, finalLabel: RegExp) {
  for (let index = 0; index < count; index += 1) {
    await answerCurrentQuestion(page)
    await expect(page.locator('.feedback')).toBeVisible()
    const button = page.locator('.feedback .primary-button')
    await expect(button).toHaveText(index + 1 === count ? finalLabel : /下一題/)
    await button.click()
  }
}

export async function finishQuickQuiz(page: Page) {
  await page.getByRole('button', { name: '測驗', exact: true }).click()
  await page.getByRole('button', { name: '開始 5 題測驗' }).click()
  await finishQuestions(page, 5, /查看結果/)
  await expect(page.getByText('測驗完成')).toBeVisible()
}
