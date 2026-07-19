import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'

const server = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4175', '--base=/english-quest-pwa/'], {
  cwd: process.cwd(), stdio: 'ignore', windowsHide: true, shell: process.platform === 'win32',
})

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try { if ((await fetch('http://127.0.0.1:4175/english-quest-pwa/')).ok) return } catch { /* server is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error('Screenshot preview server did not start')
}

try {
  await waitForServer()
  const browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.goto('http://127.0.0.1:4175/english-quest-pwa/')
  await page.getByLabel('暱稱').fill('小星')
  await page.getByRole('button', { name: '下一步：測試發音' }).click()
  await page.getByRole('button', { name: '開始示範課' }).click()
  await page.getByRole('button', { name: '下一個單字' }).click()
  await page.getByRole('button', { name: '下一個單字' }).click()
  await page.getByRole('button', { name: '完成並進入首頁' }).click()
  await page.getByRole('heading', { name: /小星，你好/ }).waitFor()
  mkdirSync('docs/screenshots', { recursive: true })
  await page.screenshot({ path: 'docs/screenshots/home-mobile.png', fullPage: true })
  await browser.close()
} finally {
  if (process.platform === 'win32' && server.pid) spawnSync('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' })
  else server.kill()
}
