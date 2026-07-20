import { existsSync, readFileSync, statSync } from 'node:fs'

const expectedBase = process.argv[2] ?? '/Learning-English/'
const required = [
  'dist/index.html', 'dist/manifest.webmanifest', 'dist/sw.js', 'dist/icons/icon-192.png',
  'dist/icons/icon-512.png', 'dist/icons/maskable-512.png', 'dist/scenes/home.svg', 'dist/scenes/weather.svg',
]
for (const file of required) {
  if (!existsSync(file) || statSync(file).size === 0) throw new Error(`缺少建置產物：${file}`)
}
const html = readFileSync('dist/index.html', 'utf8')
if (!html.includes(`${expectedBase}assets/`)) throw new Error(`index.html 未使用預期 base path：${expectedBase}`)
if (!html.includes(`${expectedBase}manifest.webmanifest`)) throw new Error('manifest 連結未套用 repository base path')
const manifest = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'))
if (manifest.display !== 'standalone') throw new Error('PWA manifest display 必須為 standalone')
if (manifest.start_url !== '.') throw new Error('PWA start_url 必須使用相對路徑')
for (const size of ['192x192', '512x512']) {
  if (!manifest.icons.some((icon) => icon.sizes === size)) throw new Error(`manifest 缺少 ${size} 圖示`)
}
if (!manifest.icons.some((icon) => icon.purpose === 'maskable')) throw new Error('manifest 缺少 maskable 圖示')
const serviceWorker = readFileSync('dist/sw.js', 'utf8')
if (!serviceWorker.includes('scenes/home.svg') || !serviceWorker.includes('manifest.webmanifest')) throw new Error('Service worker precache 未包含核心場景或 manifest')
if (!serviceWorker.includes('english-quest-learning-v6')) throw new Error('Service worker 未使用 Alphabet／Phonics cache namespace')
console.log(`PASS: base=${expectedBase}, manifest、icons、service worker、cache v6 與核心場景皆有效`)
