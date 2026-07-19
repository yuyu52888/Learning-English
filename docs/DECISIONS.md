# 實作決策紀錄

## 2026-07-18 初始決策

- 直接以 `D:\LEARN` 為 repository 根目錄，不建立額外的 `english-quest-pwa` 子資料夾。
- 介面以手機直向優先；768px 以上改為雙欄或多欄，1024px 橫向避免單純放大手機版。
- 導覽採 URL hash 與應用程式狀態，不引入路由套件，以避免 GitHub Pages 重新整理 404 並減少依賴。
- 480 筆詞彙由 24 個明確主題、每主題 20 筆的本機 TypeScript 資料產生完整模型；等級總數固定為 A 160、B 180、C 140。
- 圖像採專案自製 SVG 場景、CSS 圖形及 Unicode emoji 視覺提示，不使用遠端素材。
- 家長／老師 PIN 是可略過的本機防誤觸機制；沒有設定 PIN 時仍要求危險操作二次確認。
- 部署目標遵循規格使用 GitHub Pages；不建立或發布到其他託管平台。
- 第一版不加入音效檔，以視覺回饋與 Web Speech API 為主，避免額外素材授權與裝置突發音量問題。

## 2026-07-19 發音可靠性修正

- 發音以單一 service 管理瀏覽器 voice 清單、播放生命週期與錯誤，再由共用 React hook 提供給所有按鈕及設定頁。
- 第一輪修正曾以 0.85 作為預設；第二階段已透過 schema 2 migration 將新預設改為 0.75，並把舊偏好映射到新的離散速度。
- Workbox cache namespace 曾更新為 `english-quest-speech-v2`，並保留更新提示與舊 cache 清理。

## 2026-07-19 發音錯誤復原修正

- fallback voice 存在時，`utterance.lang` 使用該 voice 的實際語系，避免 voice 與 lang 不一致造成 `language-unavailable` 或 `synthesis-failed`。
- `voice-unavailable`、`language-unavailable` 與 `network` 僅自動重試一次；重試會清除失效 voice 或改用本機／其他英文 voice，避免無限迴圈。
- `canceled` 與 `interrupted` 視為播放狀態結束，不顯示嚴重錯誤；其他錯誤依瀏覽器回傳代碼提供不同提示。
- Workbox cache namespace曾升級為 `english-quest-speech-v3`；第二階段再升級為 v4。

## 2026-07-19 第二階段學習體驗升級

- IndexedDB schema 升至 2，但保留既有 object stores 與複合 key；migration 只補齊新設定、提示／重試、技能與情境欄位，不刪除學生或學習紀錄。schema 1 JSON 備份在匯入驗證階段轉為 schema 2。
- 全站語速改為離散的 0.6／0.75／0.9／1，預設 0.75。舊 0.68 對應 0.6，舊 0.82／0.85 對應 0.9，避免既有偏好無法載入。
- 例句不複製 2,880 筆靜態物件，而以 24 個主題的 8 種生活語境模板建立強型別資料；Level A 使用 8 個，Level B／C 使用 5 個，並以本機 session history 避免最近三次重複。
- 學習預設 English-first；中文是逐層提示之一。提示或重試答對仍保存為正向學習證據，但不提升 Leitner 盒，技能分數也依提示與重試降權。
- 情境對話採資料驅動的 13 個 scenario；每個固定 3 回合，錯誤選項只提供溫和回饋並留在目前步驟，不建立失敗結局或死路。
- 角色圖像採 repository 內 React／CSS 自製 Q 版圖形，不新增遠端圖片或第三方角色授權。
- 九個遊戲重用同一測驗、提示、發音與紀錄管線；圖片配對另外提供觸控先選再配及桌面拖曳，不以 hover 作為必要操作。
- 15 類核心題型由單一 `createQuiz` 產生；干擾選項優先同主題／詞性，快速 5 題依不同題型輪替，弱項排序只改變詞彙池優先順序。
- CSV 保留原欄位並新增提示、重試、題型、情境與技能欄位；JSON 仍是唯一可完整還原格式。
- Workbox cache namespace 升級為 `english-quest-learning-v4`，啟動時清除所有其他 `english-quest-*` cache；新版本仍採 prompt 更新，避免在作答中強制刷新。
- 實體 TTS 聲音與 iOS／Android PWA 安裝無法由 CI 聽覺驗證；自動化驗證 utterance 建立、文字、lang、rate、volume 與 speak 呼叫，實體聲音列為部署後裝置驗收。
## 2026-07-19 第三階段繁中、圖片與語速補充規格

- IndexedDB schema 升至 3；object stores、key 與 index 全部沿用。啟動及 JSON 匯入會補齊學生翻譯模式、聽力統計與舊 session 欄位，不清除學生、進度或獎勵。
- 翻譯模式改為每位學生獨立保存：一、二年級預設英中同步，三至六年級預設先英後中；英文挑戰只在作答後顯示正確英中答案。正式測驗仍以英文、圖片與語音為主，中文透過提示或答案回饋出現。
- 480 字的 2,880 個例句全部提供臺灣繁體中文；13 個情境的 39 句台詞與 117 個選項全部提供繁中、英中回饋與語音文字。詞彙模型分開保存主要意思、其他意思與目前情境意思。
- 單字圖片仍採可隨 repository 收錄的內嵌圖像／CSS 呈現，不建立遠端素材依賴。每筆資料使用唯一 asset ID、alt、visualType、構圖與 fallback；指定易混淆詞採明顯不同的物件或場景構圖，完整結果記錄於 docs/visual-asset-audit.md。
- 全站只保存一個 speechRate；單字、例句、對話、選項、整段播放、聽力遊戲、指令、答案與設定測試都透過同一 service／hook。對話與聽力頁提供直接控制，變更後先樂觀套用再寫入 IndexedDB。
- 採用短任務、清楚任務入口、即時回饋、重試、Combo、每日任務、正向連續天數、自適應複習與小節結算等通用教學原則；角色、色彩、版面、文案、場景與獎勵皆維持 English Quest 原創設計。
- Workbox cache namespace 升級為 english-quest-learning-v5；保留提示更新，啟動時移除舊 English Quest namespace，避免安裝版 PWA 持續執行舊 bundle。
## 2026-07-19 Alphabet 與 Phonics 模組

- 本次開發在 `feature/alphabet-phonics` 分支進行；修改前將穩定 HEAD `077e77b` 標記並推送為 `backup-before-alphabet-phonics`，不直接推送 main 或觸發正式 Pages 部署。
- IndexedDB schema 升至 4，只新增以 profileId 為 key 的 `moduleProgress` store；既有 profiles、wordProgress、sessions、settings、achievements 與 appMeta 不清除、不改 key。舊備份缺少新 store 時使用安全空值。
- Alphabet 與 Phonics 進度獨立於 Leitner 單字進度，避免字母練習污染既有錯題本；JSON 完整備份新 store，CSV 同時輸出模組練習列與正確率摘要。
- A–Z 資料分為 A–M、N–Z 與 factory；每個字母至少兩個生活例子、唯一 asset ID、alt、visualType，並明確分開 letterNameAudioText 與 soundAudioText。
- 自然發音第一版固定六階段、五個短母音、21 個常見子音與 12 個 CVC 單字；結構保留 `phonemeAudioPath`，日後可加入 repository 內真人錄音。
- Web Speech API 不被宣稱能輸出精準獨立音素。現階段使用完整英文發音說明與範例單字，所有播放仍共用既有 speech service、speechRate 與錯誤處理。
- 圖像採 repository 內原創 CSS 卡片構圖搭配 Unicode 語意符號，不下載第三方卡通或遠端圖片；互動不依賴 hover，觸控描寫 canvas 設定 `touch-action: none`。
- Workbox cache namespace 升級為 `english-quest-learning-v6`，沿用 prompt 更新與舊 English Quest cache 清理策略。
