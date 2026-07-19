# 授權與素材紀錄

## 專案原始碼與自製素材

- 本專案原始碼採 MIT License，詳見 `LICENSE`。
- `public/scenes/*.svg`、`public/icons/icon.svg`、`public/fallback/no-speech.svg` 與 PNG PWA 圖示均為本專案自行建立，隨專案以 MIT License 提供。
- 詞彙視覺提示使用 Unicode emoji 字元；實際彩色字形由使用者裝置作業系統／瀏覽器呈現，repository 未收錄第三方 emoji 圖檔。
- 第二階段 Q 版角色由 `src/components/QCharacter.tsx` 與 `src/styles/phase2.css` 的 HTML／CSS 幾何圖形自行建立，不使用第三方角色、圖片、字型或商標。
- 專案不含遠端圖片、商標、品牌素材、音效檔、追蹤碼或廣告素材。

## npm 套件

依賴以各套件在 npm 發布內容及 `node_modules/<package>/LICENSE*` 的授權為準。主要直接依賴如下：

| 套件 | 用途 | 授權 |
|---|---|---|
| React / React DOM | 使用者介面 | MIT |
| Vite / @vitejs/plugin-react | 開發與建置 | MIT |
| TypeScript | 型別檢查 | Apache-2.0 |
| idb | IndexedDB Promise wrapper | ISC |
| vite-plugin-pwa / Workbox | PWA 與離線快取 | MIT |
| Vitest | 單元與元件測試 | MIT |
| Testing Library | 元件互動測試 | MIT |
| Playwright | E2E 瀏覽器測試 | Apache-2.0 |
| axe-core | 基本無障礙自動檢查 | MPL-2.0 |
| ESLint 與 TypeScript ESLint | 靜態分析 | MIT |
| fake-indexeddb | 測試用 IndexedDB | Apache-2.0 |

完整且可重現的套件版本記錄於 `package-lock.json`。
