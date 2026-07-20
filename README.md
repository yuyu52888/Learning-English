# 英語小探險 English Quest

English Quest 是適合國小學生、手機直向優先的生活情境英文學習 PWA。它不需要帳號、後端、API Key 或付費服務；學生檔案、答題紀錄、錯題與複習排程只保存在目前裝置的 IndexedDB。首次成功載入後，可離線開啟內建課程、作答、保存進度與查看紀錄。

![英語小探險手機首頁](docs/screenshots/home-mobile.png)

## 完成功能

- 圖片資料具有唯一 asset ID、alt、visualType、構圖與 fallback；物件／場所分開構圖，易混淆詞稽核詳見 docs/visual-asset-audit.md。
- 480 筆內建詞彙、24 主題；每字有繁體中文、詞性、多義／情境意思，以及至少 5 個生活化英中例句；Level A 高頻字有 8 個，共 2,880 個有情境、難度、繁中翻譯與朗讀文字 metadata 的例句。選例句時避開最近三次重複。
- 8 個可點擊生活場景，以及 13 個資料驅動情境對話；每個任務有 3 回合、逐句與逐選項繁中翻譯、角色、學習目標、合理干擾答案、提示、雙語回饋、獎勵與重玩。
- 10 個可執行小遊戲：情境找物、聽音選圖、圖片配對、句子排列、對話選句、快速分類、聽力賓果、聲音尋寶、角色任務、看圖快判斷。
- 15 類核心測驗題：圖片選字、聽音選圖、聽音選字、英文選圖、配對、句子排序、句子填空、場景選句、自然回應、圖片真假、分類、對話選句、圖片選句、聽音選場景、找錯字。
- 學習卡預設顯示繁中；正式測驗作答前以英文、圖片與語音為主，中文透過提示或答案回饋出現。每位學生可獨立使用英中同步、先英後中或英文挑戰模式。提示或重試答對會記錄，但不直接提升 Leitner 盒。
- 全站共用 Web Speech service；自動優先 Natural／Neural／Enhanced 等高品質英文 voice，也可手動選擇已偵測到的英文 voice、偏好 en-US／en-GB／en-AU 與調整音量。語音選擇、音量及 0.6×／0.75×／0.9×／1× 語速都會本機保存；沒有 voice 清單時仍交由瀏覽器英文預設語音播放，Repository 本機音檔可優先播放並於失敗時回退 TTS。
- 5／10／20 題自適應測驗，優先安排錯題、常用提示與低熟練內容；錯題本與 Leitner 五盒排程。
- 進度表分列單字理解、圖片辨識、英文聽力、句子理解、情境對話、提示次數、最近七天、主題與詳細題型紀錄。
- 最多 6 位本機學生，暱稱、頭像、年級、獎勵、提示與學習紀錄互相隔離。
- 家長／老師管理、可選 4 位本機 PIN、CSV UTF-8 BOM 匯出、JSON 完整備份／驗證／原子還原。
- schema 4 IndexedDB migration；新增獨立 moduleProgress store，舊版學生、單字、對話、設定、進度、session 與 schema 1／2／3 JSON 備份不會被清除。
- A–Z 字母模組含 26 個詳情、六種短練習與滑鼠／觸控描寫；Phonics 含六階段、五短母音、21 子音、12 CVC 與七種互動遊戲。
- 字母名稱、單字、例句、發音說明與 CVC 全部共用全域 speech service 與 0.6／0.75／0.9／1 語速。
- 可安裝、離線 App Shell、prompt 更新 Service Worker；v7 cache namespace 會清理舊版 English Quest cache。
- 手機／平板響應式、44px 觸控目標、鍵盤操作、較大字體、減少動態、休息提醒及基本無障礙檢查。
- GitHub Actions CI 與 GitHub Pages 自動部署；base path 由 `GITHUB_REPOSITORY` 推導，不假設網域根目錄。

## 技術架構

- React 19、TypeScript strict、Vite 7、純 CSS
- IndexedDB + `idb`
- Web Speech API `speechSynthesis`
- `vite-plugin-pwa` + Workbox
- Vitest、Testing Library、fake-indexeddb
- Playwright + axe-core、ESLint flat config

React Context 只協調畫面與集中式 IndexedDB 資料層；詞彙例句、情境、測驗引擎與 migration 是純 TypeScript 模組。URL hash 負責五個主畫面，因此 GitHub Pages 子路徑重新整理不會 404。

## 本機安裝與啟動

需要 Node.js 22 以上與 npm。

```bash
npm install
npm run dev
```

Production 預覽：

```bash
npm run build
npm run preview
```

## 測試與品質檢查

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run test:e2e` 以正式 `/Learning-English/` 子路徑啟動 production PWA，驗證首次使用、Alphabet、Phonics、課程、提示、情境、語速持久化、多學生隔離、備份還原、離線、Service Worker、手機／平板與基本無障礙。

獨立檢查 production 產物：

```powershell
$env:GITHUB_REPOSITORY='yuyu52888/Learning-English'
npm run build
node scripts/check-build.mjs
```

## 資料格式與相容性

- IndexedDB 目前 `schemaVersion` 為 4；沿用既有 stores 與複合 key，另新增 per-profile `moduleProgress`，不清除舊單字、對話或測驗紀錄。
- 舊語速 0.68 對應 0.6；0.82／0.85 對應 0.9；缺少或無效值使用 0.75。
- JSON 匯入限制 5 MB，接受 schema 1、2 或 3，先完整驗證與正規化，再以單一 transaction 替換；失敗不破壞原資料。
- CSV 新增提示、重試、題型、情境、五項技能與聽力播放／變速統計欄位；既有基礎欄位保留。
- 清除網站資料、使用無痕模式、移除瀏覽器或裝置損壞仍可能刪除本機紀錄，請定期匯出 JSON。

## GitHub 推送

若目前資料夾尚未建立 Git repository：

```bash
git init
git add .
git commit -m "Upgrade English Quest learning experience"
git branch -M main
git remote add origin https://github.com/yuyu52888/Learning-English.git
git push -u origin main
```

已有 `origin` 時不要重複新增；先以 `git remote -v` 確認。

## GitHub Pages 啟用

1. 將專案推送到 GitHub 的 `main`。
2. 到 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選 **GitHub Actions**。
4. 執行 **Deploy GitHub Pages** workflow，或再次 push。
5. 成功後網址通常為 `https://YOUR_NAME.github.io/REPOSITORY_NAME/`。
6. 後續 push 至 `main` 會先檢查、建置，再自動發布 `dist`。

## 部署後驗收

1. 開啟 Pages 子路徑網址，確認無 404、Console 無錯誤。
2. 建立學生並完成示範課，重新整理確認檔案仍存在。
3. 在設定選擇英文 voice、en-US／en-GB／en-AU 偏好、音量與四種語速，播放完整試聽句；重新整理確認選擇保存，並檢查語音診斷的 voice、lang、speaking、pending、paused。
4. 在場景探索播放單字與例句；在情境對話完成三回合，測試單句慢速、整段播放及提示。
5. 完成圖片配對與至少另一個小遊戲，確認錯誤可重試、完成後有結果與重玩。
6. 完成 5 題測驗，確認出現五種題型；要求中文提示後再作答，進度頁應增加提示次數。
7. 建立第二位學生，確認星星、Leitner 盒、技能分數與紀錄互不混用。
8. 匯出 JSON 與 CSV；重設後匯入 JSON，驗證學生、進度與新版設定復原。
9. 等 Service Worker 啟用後離線重新載入；重新部署時確認顯示「更新並重新載入」。
10. 以 320×568、360×800、375×667、390×844、412×915、430×932、768×1024、1024×768 與 915×412 橫向尺寸檢查無水平溢出、200% 字級不裁切且觸控按鈕可用。
11. Android Chrome／桌面 Chrome 或 Edge 使用「安裝應用程式」；iPhone／iPad Safari 使用「分享 → 加入主畫面」，再重做語音與離線檢查。

## 清除舊 PWA 快取

正常情況下新版啟動會刪除舊 `english-quest-*` cache，並由更新提示切換到 `english-quest-learning-v7`。若裝置仍顯示舊版：

1. 關閉所有 English Quest 分頁與已安裝 PWA。
2. Chrome／Edge DevTools → Application → Service Workers → **Unregister**。
3. Application → Storage → **Clear site data**，再重新開啟 Pages URL。
4. iPhone／iPad 可先移除主畫面 App，再到 Safari 網站資料移除該 Pages 網域，重新開啟並加入主畫面。

清除網站資料也會移除 IndexedDB 學習紀錄；操作前先匯出 JSON。

## 內容與素材維護

- 詞彙 seed：`src/data/vocabulary/seeds-a.ts`、`seeds-b.ts`；例句模板與選擇器：`src/data/vocabulary/examples.ts`。
- 主題與場景：`src/data/themes.ts`、`src/data/scenes.ts`；對話：`src/data/scenarios/`。
- Q 版角色是 `QCharacter.tsx` 與 CSS 自製圖形；場景 SVG 位於 `public/scenes/`，不得引用遠端資源。
- 調整詞彙、例句、題型、進度或 schema 時，必須同步 validation、migration、JSON 匯入與測試。

## 已知限制

- TTS voice、音色與離線能力由作業系統和瀏覽器提供；voice list 為空時仍會用 `lang="en-US"` 呼叫 `speak()`，但裝置若未安裝英文語音仍可能無聲。
- 自動測試可驗證 utterance 文字、語系、速度、音量與 `speak()` 呼叫，無法自動判斷實體喇叭是否真的出聲；Chrome、Edge、Android Chrome、iPhone Safari、iPad Safari 與安裝後 PWA 仍需實機驗收。
- 本機 PIN 是防誤觸，不是安全帳號；本專案沒有雲端同步，跨裝置需手動匯出／匯入 JSON。

## 隱私與授權

不收集真實姓名、學校、電話、電子郵件或定位；不含廣告、分析、追蹤、聊天、公開排行榜、登入或外部 API。學生模式不顯示外部網站連結。

原始碼與自製素材採 MIT License；第三方套件與素材記錄見 [LICENSES.md](LICENSES.md)。
