# 英語小探險 English Quest
## Codex 專案規格暨完整執行書

> 本文件不是概念提案，而是可直接交給 Codex 執行的完整專案指令。  
> 目標：從空白資料夾建立一套可部署到 GitHub Pages、可在手機與平板安裝使用、適合國小學生的英文學習 PWA。

---

# 0. 給 Codex 的最高優先執行指令

你現在要**直接完成可執行專案**，不是只提供架構、範例或待辦清單。

請依序完成：

1. 讀取本文件全部內容。
2. 檢查專案根目錄是否包含 `andrej-karpathy-skills-main.zip`。
3. 若 ZIP 存在：
   - 僅解壓並閱讀其中的 Markdown、MDC、JSON 等文字規範；不要執行未知程式。
   - 將其中「先思考、簡潔優先、精準修改、目標驅動」四項原則整合成根目錄的 `AGENTS.md`。
   - `AGENTS.md` 還必須補入本專案的建置、測試、資料與兒童產品規範。
4. 建立完整專案、所有必要檔案、初始學習資料、測試、GitHub Actions 與說明文件。
5. 持續執行並修正，直到以下指令全部成功：
   - `npm install`
   - `npm run lint`
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
   - `npm run test:e2e`（執行環境允許時）
6. 檢查手機與平板版面、離線使用、發音、進度保存、測驗及部署設定。
7. 完成後輸出：
   - 已完成項目
   - 實際測試結果
   - 重要檔案列表
   - GitHub Pages 啟用方式
   - 尚未完成或受瀏覽器限制的項目

## 執行原則

- 遇到不影響核心功能的小細節，採用本文件預設值，不要停下來等待回答。
- 只有在缺少必要檔案、需求互相矛盾或無法安全實作時才提問。
- 不要只建立漂亮首頁；所有主要流程都必須真的可操作。
- 不要加入未要求的後端、帳號系統、付費服務、廣告、聊天、排行榜或社群功能。
- 不要留下大量 TODO、假資料按鈕、空白頁或無作用操作。
- 優先完成可靠的最小架構，不要過度抽象。
- 每項完成標準都要用實際操作或自動測試驗證。

---

# 1. 專案定位

## 1.1 專案名稱

- 中文名稱：**英語小探險**
- 英文名稱：**English Quest**
- Repository 建議名稱：`english-quest-pwa`
- 可在單一設定檔修改名稱，不要散落硬編碼。

## 1.2 核心目標

建立一款適合國小一至六年級學生使用的生活化英文學習 App，其中以三、四年級為預設難度。App 必須讓學生透過圖片、英文語音、情境互動、短時間關卡、收集與個人成長紀錄產生學習興趣，而不是只把傳統選擇題套上遊戲外觀。

## 1.3 使用環境

- 手機直向優先。
- 平板直向與橫向皆可使用。
- 電腦瀏覽器可供家長、老師或開發測試。
- 可安裝到手機或平板主畫面，外觀接近原生 App。
- 第一次成功載入後，核心課程與紀錄功能可離線使用。
- 部署目標為 GitHub Pages。

## 1.4 第一版不做

- 不做原生 iOS／Android 專案。
- 不上架 App Store 或 Google Play。
- 不建立伺服器、資料庫或會員登入。
- 不收集真實姓名、學校、電話、電子郵件或定位。
- 不使用廣告、追蹤碼、第三方分析、聊天或公開排行榜。
- 不使用需要付費或 API 金鑰的語音服務。
- 不將語音辨識列為第一版必要功能。

---

# 2. 產品設計原則

## 2.1 學習趣味

採用輕量冒險與寵物養成，不設競爭壓力：

- 完成課程可獲得星星、金幣、貼紙與寵物經驗。
- 解鎖地圖區域、主題徽章與單字圖鑑。
- 所有獎勵只用於視覺成長，不得有抽卡、隨機付費、體力付費或誘導消費。
- 不以全班排名刺激學生，重點放在自己的進步。
- 每次課程控制在約 3～5 分鐘。
- 每次只介紹 3～5 個新單字，搭配 5～8 個複習單字。

## 2.2 生活化情境

至少建立以下 8 個可解鎖區域，每區包含 2～4 個主題：

1. 我的家 Home
2. 開心校園 School
3. 美食街 Food Street
4. 動物島 Animal Island
5. 自然公園 Nature Park
6. 活力運動場 Sports Field
7. 城市中心 City Center
8. 天氣山 Weather Mountain

情境不能只是背景圖，必須包含可點擊或拖曳的物件。例如：

- 房間：點床、書桌、燈、門，播放英文並顯示單字。
- 教室：把 pencil、book、ruler 拖到正確位置。
- 商店：依語音選出 apple、milk、bread 放進購物籃。
- 餐廳：完成簡短點餐對話。
- 公園：依提示找出 tree、flower、bird。
- 公車站：依簡單句子選擇正確交通工具。

## 2.3 圖像記憶

- 每個單字都要有明確的視覺提示欄位。
- 第一版可使用：本機 SVG、簡單物件插圖、清楚的大型 emoji 或幾何剪影。
- 每個主要情境至少要有一張專案內建的本機 SVG 場景圖。
- 不得依賴遠端圖片網址，避免離線失效與著作權風險。
- 圖片不得含品牌、商標、廣告或不適合兒童的內容。
- 圖像風格保持一致：圓角、明亮、簡潔、辨識度高、背景不雜亂。
- 不要為了追求大量精緻插圖而犧牲可執行性；先確保所有詞彙都有可辨識視覺提示。

## 2.4 英文發音

- 使用瀏覽器 Web Speech API 的 `speechSynthesis`。
- 預設語言：`en-US`。
- 設定頁可切換 `en-US`／`en-GB`。
- 預設語速約 `0.82`，可調整慢速／正常。
- 每個單字卡、例句、情境物件與聽力題都要有播放按鈕。
- 新播放前先停止上一段語音，避免多段重疊。
- 優先選擇裝置中符合語言的英文 voice；找不到時使用瀏覽器預設 voice。
- 對沒有可用語音的情況顯示清楚提示，不可造成頁面錯誤。
- 單字資料結構保留可選的 `audioSrc`，未來可用真人錄音覆蓋 TTS。

---

# 3. 建議新增並納入第一版的功能

以下項目能明顯提升實用性，直接列入第一版：

## 3.1 多學生檔案

- 同一裝置可建立最多 6 個本機學生檔案。
- 只需暱稱、頭像與年級，不收集其他個資。
- 可切換學生，進度互不混用。
- 暱稱最長 20 字元，預設提供不具識別性的名稱。

## 3.2 錯題本與間隔複習

- 答錯單字自動加入「需要複習」。
- 使用簡化 Leitner 五盒制，不需複雜 AI：
  - Box 1：當天或下一次
  - Box 2：1 天後
  - Box 3：3 天後
  - Box 4：7 天後
  - Box 5：14 天後
- 答對升一盒，答錯回到 Box 1。
- 首頁顯示今天應複習的單字數量。

## 3.3 家長／老師檢視模式

- 以簡單的 4 位數本機 PIN 進入；PIN 不是高安全帳號機制，只用於避免學生誤觸設定。
- 可查看詳細紀錄、匯出資料、重設進度及切換年級。
- PIN 可略過，但危險操作需二次確認。

## 3.4 資料匯出與還原

- 匯出完整備份為 JSON。
- 匯入 JSON 前先驗證版本與資料格式。
- 匯出學習紀錄表為 CSV，使用 UTF-8 BOM，確保繁中 Excel 可正確開啟。
- CSV 至少包含：日期、學生、主題、模式、題數、答對、正確率、花費秒數、新學單字、複習單字。
- 不依賴雲端也能搬移紀錄。

## 3.5 休息提醒與健康使用

- 連續使用 20 分鐘後顯示友善休息提示。
- 不強制中斷，不使用恐嚇或失敗語氣。
- 設定頁可關閉提示。

## 3.6 無障礙與閱讀選項

- 觸控區域至少約 44×44 CSS px。
- 文字與背景維持清楚對比。
- 不只靠顏色表達正誤，需搭配圖示與文字。
- 支援系統減少動態效果設定。
- 可切換較大字體。
- 所有按鈕、圖片與互動區具備可理解的可存取名稱。

---

# 4. 技術架構

## 4.1 技術選型

使用目前維護中的穩定版本，建立 lockfile，不要盲目使用舊版：

- React
- TypeScript，開啟 strict mode
- Vite
- `vite-plugin-pwa`
- IndexedDB；可使用輕量 `idb` wrapper
- Vitest + Testing Library
- Playwright 作主要流程 E2E
- ESLint
- 純 CSS／CSS Modules／CSS Custom Properties

## 4.2 禁止的技術選型

- 不使用 Next.js、Nuxt、SSR 或需要伺服器的框架。
- 不使用 Firebase、Supabase、MongoDB、SQL 或任何後端。
- 不使用大型 UI Framework，避免為簡單介面引入過多依賴。
- 不使用 Tailwind，除非現有專案已經存在；空白專案以一般 CSS 為主。
- 不使用 Redux；以 React Context、hooks 與局部 state 處理。
- 不引入付費 API 或需要 secret 的服務。

## 4.3 導覽策略

- GitHub Pages 子路徑部署必須可正常運作。
- 使用 Hash Router 或簡單狀態式畫面導覽，避免重新整理出現 404。
- 手機底部導覽最多 5 項：
  1. 首頁
  2. 學習
  3. 複習
  4. 測驗
  5. 進度
- 設定放在右上角，不占第六個底部項目。

## 4.4 建議目錄

保持清楚但不要過度切割：

```text
english-quest-pwa/
├─ .github/
│  └─ workflows/
│     ├─ ci.yml
│     └─ deploy.yml
├─ public/
│  ├─ icons/
│  └─ fallback/
├─ src/
│  ├─ app/
│  ├─ components/
│  ├─ features/
│  │  ├─ adventure/
│  │  ├─ learn/
│  │  ├─ review/
│  │  ├─ quiz/
│  │  └─ progress/
│  ├─ data/
│  │  ├─ vocabulary/
│  │  ├─ scenes/
│  │  └─ achievements.ts
│  ├─ assets/
│  │  ├─ scenes/
│  │  ├─ words/
│  │  └─ ui/
│  ├─ lib/
│  │  ├─ db.ts
│  │  ├─ speech.ts
│  │  ├─ scheduler.ts
│  │  ├─ export.ts
│  │  └─ validation.ts
│  ├─ styles/
│  ├─ types/
│  └─ tests/
├─ e2e/
├─ AGENTS.md
├─ README.md
├─ PROJECT_SPEC.md
├─ package.json
├─ vite.config.ts
└─ tsconfig.json
```

若實作時更簡單的目錄可以維持相同可讀性，可以合理合併；不要為了完全匹配樹狀圖而製造空資料夾。

---

# 5. 詞彙範圍與資料規格

## 5.1 數量目標

第一版內建 **480 個完整詞彙／基礎片語項目**，分三級：

- Level A：國小一、二年級，160 項
- Level B：國小三、四年級，180 項，預設等級
- Level C：國小五、六年級，140 項

不宣稱完全對應任何單一出版社或正式課綱；以台灣國小常見、生活可用、可具象化的基礎英文為原則。

## 5.2 24 個主題

每主題約 20 項：

1. Colors 顏色
2. Shapes 形狀
3. Numbers and Time 數字與時間
4. Family and People 家人與人物
5. Body 身體
6. Feelings 感受
7. Classroom 教室
8. School Things 文具與學用品
9. Rooms at Home 家中空間
10. Furniture and Appliances 家具與家電
11. Food 食物
12. Drinks 飲料
13. Clothes 衣物
14. Daily Routines 日常作息
15. Animals 動物
16. Plants and Nature 植物與自然
17. Weather and Seasons 天氣與季節
18. Transportation 交通工具
19. Places in Town 城市地點
20. Sports and Hobbies 運動與興趣
21. Jobs 職業
22. Common Verbs 常用動詞
23. Adjectives and Opposites 形容詞與相反詞
24. Position and Simple Phrases 方位與簡短生活片語

## 5.3 詞彙選擇規則

- 優先選擇兒童日常看得到、用得到、容易用圖片呈現的字。
- 英文使用完整常見形式，不以縮寫取代正式單字；例如優先使用 `television`，可另外標記常見縮寫 `TV`。
- 不加入成人、暴力、賭博、酒精、菸品、政治、宗教爭議或不適齡詞彙。
- 例句以現在簡單式、祈使句、`I like...`、`This is...`、`I can...`、`Where is...` 等基礎結構為主。
- 例句不超過約 8 個英文單字，除非自然表達需要。
- 繁中翻譯自然且適合台灣用語。
- 避免同義字重複占用大量名額。
- 資料必須通過自動驗證：ID 唯一、英文不可空白、翻譯不可空白、主題合法、等級合法、例句包含目標字或合理變化。

## 5.4 TypeScript 資料模型

可依實作調整命名，但至少保留以下資訊：

```ts
export type GradeBand = 'A' | 'B' | 'C';

export interface VocabularyItem {
  id: string;
  word: string;
  zhTW: string;
  gradeBand: GradeBand;
  themeId: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'phrase' | 'other';
  article?: 'a' | 'an' | 'the';
  plural?: string;
  commonShortForm?: string;
  visual: {
    kind: 'svg' | 'emoji' | 'shape';
    value: string;
    alt: string;
  };
  exampleEn: string;
  exampleZhTW: string;
  audioSrc?: string;
  tags: string[];
}
```

## 5.5 場景資料模型

```ts
export interface SceneItem {
  id: string;
  vocabularyId: string;
  xPercent: number;
  yPercent: number;
  widthPercent: number;
  heightPercent: number;
}

export interface LearningScene {
  id: string;
  titleZhTW: string;
  titleEn: string;
  regionId: string;
  gradeBands: GradeBand[];
  backgroundAsset: string;
  vocabularyIds: string[];
  interactiveItems: SceneItem[];
}
```

---

# 6. 學習流程與互動模式

## 6.1 新手引導

首次開啟：

1. 選擇學生頭像。
2. 輸入暱稱。
3. 選擇年級或「先從基礎開始」。
4. 播放一次英文發音測試。
5. 用 3 個單字完成約 1 分鐘示範課。
6. 進入首頁。

新手引導可略過，之後可在設定重新播放。

## 6.2 單次課程循環

每課依序包含：

1. **看圖聽音**：顯示圖片、英文、繁中與播放按鈕。
2. **找一找**：在情境中點選指定物件。
3. **配一配**：圖片與單字配對或拖曳。
4. **想一想**：不先顯示答案，從 3～4 個選項回想。
5. **用一用**：將單字放入非常簡短的句子。
6. **小結算**：顯示學會內容、需要複習內容與獎勵。

## 6.3 互動題型

至少實作以下題型：

- 圖片選英文
- 英文選圖片
- 聽英文選圖片
- 中英文配對
- 拖曳單字到場景物件
- 字母積木排序拼字
- 簡單句子缺字選擇
- 情境指令，例如 `Put the apple in the basket.`

## 6.4 回饋規則

答對：

- 短動畫、柔和音效、正面文字。
- 可再次播放正確英文。

答錯：

- 不顯示紅色大叉或羞辱語句。
- 顯示「再看看圖片」、「聽一次」或「答案是…」。
- 同一題稍後以不同形式再次出現。
- 自動加入錯題本。

---

# 7. 測驗功能

## 7.1 測驗入口

提供：

- 快速 5 題
- 標準 10 題
- 挑戰 20 題
- 自選主題
- 只考錯題
- 只考本週學過的單字

## 7.2 題目分配

- 題型盡量平均，不可整份幾乎都是同一類型。
- 同一單字不可連續重複。
- 先依學生等級與已解鎖內容取題。
- 選項不能出現重複字。
- 干擾選項優先選同主題、相近難度，但不得模糊到有兩個合理答案。
- 聽力題若裝置不支援語音，需自動換成其他題型。

## 7.3 測驗結果

顯示：

- 答對題數
- 正確率
- 本次花費時間
- 進步提示
- 錯題列表
- 每題正確答案、繁中解釋與發音按鈕
- 「立即複習錯題」按鈕

預設不設倒數時間；設定頁可開啟輕量挑戰計時。

---

# 8. 進度表與紀錄表

## 8.1 學生首頁摘要

- 今日學習分鐘
- 今日完成課程
- 今日應複習單字
- 已掌握單字數／目前等級總數
- 連續學習天數
- 目前寵物等級
- 最近解鎖徽章

## 8.2 進度頁

至少包含：

- 各主題完成百分比
- 新學／學習中／熟悉／已掌握單字數
- 最近 7 天學習柱狀圖或簡單格狀圖
- 最近 7 天正確率
- 錯題最多的 10 個單字
- 學習紀錄表

## 8.3 紀錄表欄位

| 欄位 | 說明 |
|---|---|
| 日期時間 | 本機時間 |
| 學生 | 暱稱 |
| 模式 | 課程／複習／測驗 |
| 地區或主題 | 所屬內容 |
| 題數 | 總題數 |
| 答對 | 正確數 |
| 正確率 | 百分比 |
| 花費時間 | 秒或分秒 |
| 新學單字 | 數量 |
| 複習單字 | 數量 |
| 獎勵 | 星星／金幣 |

## 8.4 掌握度

每個單字保留：

```ts
export interface WordProgress {
  profileId: string;
  vocabularyId: string;
  box: 1 | 2 | 3 | 4 | 5;
  correctCount: number;
  wrongCount: number;
  consecutiveCorrect: number;
  lastSeenAt?: string;
  nextReviewAt?: string;
  masteredAt?: string;
}
```

已掌握建議條件：

- 位於 Box 5；且
- 累積至少答對 5 次；且
- 最近 3 次沒有答錯。

---

# 9. 本機儲存

## 9.1 IndexedDB stores

至少包含：

- `profiles`
- `wordProgress`
- `sessions`
- `settings`
- `achievements`
- `appMeta`

## 9.2 儲存規則

- 所有寫入集中於資料層，不在元件內散落直接操作 IndexedDB。
- 資料結構具有 `schemaVersion`。
- 更新版本時提供安全 migration。
- 設定與紀錄在重新整理、關閉瀏覽器、離線時仍保留。
- 匯入備份前建立目前資料的暫存備份，匯入失敗不得破壞原資料。
- 重設進度必須二次確認。

---

# 10. UI／UX 規格

## 10.1 視覺風格

- 明亮、溫和、圓潤、童趣，但不要過度幼兒化。
- 主要內容卡片化，留白清楚。
- 字體以系統字體為主，避免額外下載大字型。
- 中文與英文層級明確；英文單字為視覺主角。
- 正確回饋可使用綠色，但需有勾號與文字。
- 錯誤回饋使用溫和橘色，不以鮮紅閃爍。
- 動畫短且可關閉。

## 10.2 響應式斷點

至少驗證：

- 360×640 手機
- 390×844 手機
- 768×1024 平板直向
- 1024×768 平板橫向
- 1366×768 桌面

## 10.3 平板版

- 可使用左右雙欄，例如左側場景、右側單字卡。
- 不把手機版單純放大到整個畫面。
- 橫向模式不應產生大面積空白或過長單行內容。

## 10.4 基本元件

至少建立並實際使用：

- App Shell
- Bottom Navigation
- Student Profile Switcher
- Word Card
- Speak Button
- Progress Ring／Bar
- Scene Hotspot
- Quiz Choice
- Drag and Drop Board
- Result Summary
- Confirm Dialog
- Offline Status Banner
- Install App Prompt／Instructions

---

# 11. PWA 與離線規格

- 具備 Web App Manifest。
- `display: standalone`。
- 提供 192×192、512×512 與 maskable icon。
- 具有適合主題的 `theme_color` 與 `background_color`。
- Service Worker 快取 App Shell、詞彙資料、場景 SVG 與必要 UI 資產。
- 更新版本時顯示「有新版本，點擊更新」，不要無提示強制刷新正在作答的頁面。
- 第一次成功載入後，在飛航模式重新開啟仍可：
  - 進入首頁
  - 開啟已內建課程
  - 播放裝置提供的 TTS（若瀏覽器離線 voice 可用）
  - 作答
  - 保存進度
  - 查看紀錄
- 不快取不必要的大型資源。
- 對 Safari／iOS 無法直接顯示標準安裝提示時，顯示簡單的加入主畫面說明。

---

# 12. GitHub 與一鍵部署

## 12.1 GitHub Pages

建立 `.github/workflows/deploy.yml`：

- `push` 到 `main` 自動建置與部署。
- 支援 `workflow_dispatch` 手動執行。
- 使用 GitHub Pages 官方 Actions 流程。
- 設定必要 permissions：`contents: read`、`pages: write`、`id-token: write`。
- 上傳 Vite 的 `dist`。
- 使用 concurrency，避免舊部署覆蓋新部署。

## 12.2 Vite base path

部署不得要求使用者手動把 repository 名稱寫進程式：

- 本機開發使用 `/`。
- GitHub Actions 中從 `GITHUB_REPOSITORY` 推導 repository 名稱，產生正確 base path；或採用經實測可行的等效相對路徑方案。
- 建置後所有 JS、CSS、manifest、icons、SVG 與 Service Worker 路徑都必須在 `https://<user>.github.io/<repo>/` 下正常。

## 12.3 CI

建立 `.github/workflows/ci.yml`：

- Pull Request 與 push 時執行。
- 安裝依賴使用 lockfile。
- 執行 lint、typecheck、unit test、build。
- E2E 可依執行時間設為獨立 job，但必須提供本機指令。

## 12.4 README 部署說明

README 必須用繁體中文清楚列出：

1. 建立 GitHub repository。
2. 將專案 push 到 `main`。
3. 進入 Settings → Pages。
4. Source 選 GitHub Actions。
5. 重新執行 Deploy workflow 或再 push 一次。
6. 取得公開網址。
7. 手機開啟並加入主畫面。

所謂一鍵部署在本專案中的定義：**完成 GitHub Pages 初次設定後，每次 push 到 main 或按下 Run workflow 即自動完成建置與發布。**

---

# 13. 隱私、安全與兒童保護

- 不收集或傳送學生資料。
- 不載入廣告、追蹤器或第三方分析程式。
- 不在學生模式顯示外部網站連結。
- 所有資料預設只存在目前裝置。
- 匯出檔由使用者主動下載。
- 匯入 JSON 需驗證大小、schema 與欄位，拒絕未知可執行內容。
- 不使用 `dangerouslySetInnerHTML` 顯示外部或匯入文字。
- 無任何 API key 或 secret 寫入前端。
- 依賴數量保持精簡，避免不必要套件。
- README 說明：清除瀏覽器資料可能刪除本機進度，建議定期匯出備份。

---

# 14. 音效與動畫

- 可加入簡短本機音效：答對、解鎖、完成課程。
- 預設音量溫和，可獨立關閉音效與英文發音。
- 音效檔使用開放授權或自行產生，並在 `LICENSES.md` 記錄來源。
- 不使用突然的大音量、長時間循環、閃爍或強烈震動。
- 尊重 `prefers-reduced-motion`。

---

# 15. 測試規格

## 15.1 Unit tests

至少測試：

- 480 筆詞彙資料完整性。
- 詞彙 ID 唯一。
- 主題與年級分配合法。
- 測驗選項不重複。
- 題型分配不會全部相同。
- Leitner 複習日期計算。
- 答對升盒、答錯回 Box 1。
- 掌握條件。
- CSV escaping 與 UTF-8 BOM。
- JSON 匯入驗證。
- GitHub Pages base path helper。

## 15.2 Component tests

至少測試：

- 點擊發音按鈕呼叫 speech service。
- 作答後顯示正確回饋。
- 錯題加入複習。
- 切換學生後顯示對應進度。
- 無 TTS 支援時顯示替代提示。
- 重設進度有二次確認。

## 15.3 E2E tests

至少建立以下流程：

1. 首次建立學生 → 完成新手課程 → 進入首頁。
2. 進入主題課程 → 完成一課 → 進度增加。
3. 完成 5 題測驗 → 查看結果 → 錯題進入複習。
4. 重新載入頁面 → 進度仍存在。
5. 建立第二位學生 → 兩位紀錄互不混用。
6. 匯出 JSON → 清除測試資料 → 匯入 → 紀錄還原。
7. 在 GitHub Pages 子路徑模擬環境開啟主要頁面。

## 15.4 手動驗收

- Android Chrome。
- iPhone／iPad Safari，若環境可取得。
- 桌面 Chrome 或 Edge。
- 網路斷線後重新開啟。
- TTS voice 不同裝置的 fallback。
- 360 px 寬度無水平捲動。
- 平板橫向與直向皆可操作。

---

# 16. 驗收標準 Definition of Done

只有以下全部成立才算完成：

## 核心功能

- [ ] 可建立與切換學生檔案。
- [ ] 至少 480 筆有效詞彙已內建。
- [ ] 至少 8 個生活情境區域可進入。
- [ ] 每個區域有實際互動，不是空白占位。
- [ ] 單字、例句與聽力題可播放英文。
- [ ] 至少 7 種題型可使用。
- [ ] 5／10／20 題測驗可完成。
- [ ] 錯題本與 Leitner 複習可運作。
- [ ] 進度摘要、主題進度與紀錄表可查看。
- [ ] JSON 備份、JSON 還原與 CSV 匯出可運作。
- [ ] 重新整理後資料不消失。

## PWA／部署

- [ ] 可建置為靜態檔案。
- [ ] GitHub Pages 子路徑資產正常。
- [ ] push 到 main 可自動部署。
- [ ] 可安裝到支援的手機／平板主畫面。
- [ ] 第一次載入後可離線開啟核心功能。
- [ ] 新版 Service Worker 不會在作答中強制刷新。

## 品質

- [ ] `npm run lint` 成功。
- [ ] `npm run typecheck` 成功。
- [ ] `npm test` 成功。
- [ ] `npm run build` 成功。
- [ ] 核心 E2E 成功或清楚記錄環境限制。
- [ ] 無未處理的 console error。
- [ ] 無空按鈕、死連結、假功能或主要 TODO。
- [ ] 手機和平板無嚴重排版問題。
- [ ] 所有第三方資產具有授權紀錄。

---

# 17. AGENTS.md 必須包含的專案規則

Codex 應建立根目錄 `AGENTS.md`，內容需簡潔且至少包含：

1. 先閱讀 `PROJECT_SPEC.md`。
2. 先說明必要假設與可驗證計畫，再修改。
3. 最少程式碼完成需求，不做推測性功能。
4. 僅修改與任務直接相關的檔案。
5. 任何資料模型變更都要更新 migration 與測試。
6. 任何新題型都要補 unit／component test。
7. 所有使用者介面文字使用繁體中文；英文學習內容除外。
8. 所有兒童資料只保存在本機，除非規格另行變更。
9. 不加入追蹤、廣告、登入或外部 API。
10. 完成前執行 lint、typecheck、test、build。
11. 修 bug 時先建立可重現測試，再修正。
12. 不刪除不理解的既有程式或註解。
13. 依賴必須有明確用途，避免大型套件。
14. 修改後回報實際執行的測試與結果。

---

# 18. README 必須包含

- 專案介紹與截圖位置。
- 功能列表。
- 技術架構。
- 本機安裝與啟動指令。
- 測試指令。
- GitHub Pages 部署步驟。
- PWA 安裝方式：Android、iPhone／iPad。
- 資料保存方式與備份提醒。
- 詞彙資料如何新增。
- SVG／音效如何替換。
- 已知限制：TTS voice 由裝置與瀏覽器提供，聲音可能不同。
- 授權資訊。

---

# 19. 建議實作順序

Codex 應以可驗證的小步驟完成：

1. 建立 Vite + React + TypeScript 基礎專案。  
   驗證：開發模式、typecheck、build 成功。
2. 建立主題、導覽與響應式 App Shell。  
   驗證：手機與平板尺寸無水平捲動。
3. 建立詞彙 schema、480 筆資料與驗證測試。  
   驗證：資料測試全數通過。
4. 建立 IndexedDB 與多學生檔案。  
   驗證：重新整理後資料保存、學生隔離。
5. 建立 TTS service 與 Word Card。  
   驗證：單字與例句播放、無 voice fallback。
6. 建立課程與至少 8 個情境互動。  
   驗證：每區可完成一個完整課程循環。
7. 建立測驗引擎與 7 種題型。  
   驗證：5／10／20 題與題型分配測試。
8. 建立 Leitner 複習與錯題本。  
   驗證：升盒、降盒與日期計算。
9. 建立進度頁、紀錄表、JSON／CSV。  
   驗證：匯出、重設、匯入還原。
10. 建立 PWA、Service Worker 與更新提示。  
    驗證：離線重新開啟核心流程。
11. 建立 CI 與 GitHub Pages deploy。  
    驗證：`dist` 正確、子路徑正常。
12. 執行完整測試、修正錯誤、補 README。  
    驗證：Definition of Done 全部檢查。

---

# 20. 第二階段候選功能，不要在第一版自行加入

除非使用者之後指定，以下只留在 Roadmap：

- 老師建立班級與雲端同步。
- Google Drive 自動備份。
- 真人錄音完整語音包。
- 麥克風口說評分。
- 自訂題庫 Excel／CSV 匯入。
- 多語言介面。
- 班級報表與列印作業單。
- 原生 App 商店封裝。
- AI 對話角色。

第一版架構可保留合理擴充點，但不得為這些未實作功能建立大量抽象或空頁面。

---

# 21. 最終交付物

Codex 必須在 repository 中完成：

- 可直接執行的完整原始碼。
- `AGENTS.md`。
- `README.md`。
- 本規格副本 `PROJECT_SPEC.md`。
- 480 筆詞彙與情境資料。
- PWA manifest、icons、Service Worker。
- IndexedDB schema 與 migration。
- Unit／component／E2E tests。
- `.github/workflows/ci.yml`。
- `.github/workflows/deploy.yml`。
- `LICENSE`。
- `LICENSES.md`，記錄第三方素材與套件授權。
- 最終無主要 TODO 的 production build。

---

# 22. 官方技術參考

實作時以官方文件與目前穩定版本為準：

- Codex `AGENTS.md`：https://developers.openai.com/codex/agent-configuration/agents-md
- Vite 靜態部署：https://vite.dev/guide/static-deploy
- GitHub Pages 自訂 workflow：https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- Web Speech API：https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- SpeechSynthesis：https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
- IndexedDB：https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- Service Worker：https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
- Progressive Web Apps：https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps

---

# 23. Codex 最終回報格式

完成後請依此格式回報：

```markdown
## 完成摘要
- ...

## 功能驗證
- [x] ...

## 測試結果
- npm run lint: PASS/FAIL
- npm run typecheck: PASS/FAIL
- npm test: PASS/FAIL
- npm run build: PASS/FAIL
- npm run test:e2e: PASS/FAIL/SKIPPED（原因）

## GitHub Pages
- Workflow: ...
- 初次設定步驟: ...
- 預期網址格式: ...

## 已知限制
- ...

## 重要檔案
- ...
```

不要只說「已完成」；必須列出實際執行結果與限制。
