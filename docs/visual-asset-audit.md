# English Quest 圖片語意唯一性稽核

稽核範圍為 480 筆詞彙。每筆圖片都有唯一 `assetId`、包含英文與繁體中文意思的唯一 alt、`visualType`、構圖說明與 fallback。現行單字圖採 Repository 內程式資料產生的內嵌圖像，因此「圖片路徑」以 `inline:<assetId>` 表示；沒有共用遠端圖片或需要 API Key 的素材。

自動測試結果以 `src/tests/translationVisual.test.ts` 為準：480 個 asset ID 與 alt 均唯一，沒有 object／place 共用同一個圖像值；缺圖時會顯示有說明文字的替代圖示。

## 易混淆詞稽核與修改結果

| 單字 | 中文意思 | 圖片路徑 | visualType | 重複 | 需要修改的原因 | 修改結果 |
|---|---|---|---|---|---|---|
| bed | 床 | inline:visual-furniture-appliances-01-bed | object | 否 | 原圖容易與 bedroom 相同 | 改為單一床、簡單背景構圖 |
| bedroom | 臥室 | inline:visual-rooms-home-01-bedroom | place | 否 | 必須表達完整空間 | 改為床、窗戶、衣櫃的房間場景 |
| table | 桌子 | inline:visual-furniture-appliances-03-table | object | 否 | 原圖容易與 dining room 混淆 | 改為單一桌面構圖 |
| dining room | 飯廳 | inline:visual-rooms-home-05-dining-room | place | 否 | 必須表達用餐空間 | 改為餐桌、餐椅、窗戶的完整場景 |
| school | 學校 | inline:visual-places-town-01-school | place | 否 | 不可只像 classroom | 改為校舍、校門與通行區 |
| classroom | 教室 | inline:visual-classroom-01-classroom | place | 否 | 不可只像 school 建築 | 改為黑板、桌椅與老師的室內場景 |
| kitchen | 廚房 | inline:visual-rooms-home-03-kitchen | place | 否 | 不可只用 stove 表示 | 改為冰箱、爐具與櫥櫃的完整空間 |
| stove | 爐子 | inline:visual-furniture-appliances-08-stove | object | 否 | 必須與 kitchen 空間分開 | 改為單一爐具構圖 |
| bathroom | 浴室 | inline:visual-rooms-home-02-bathroom | place | 否 | 場所不可只用單一設備 | 改為浴缸、淋浴、馬桶的完整空間 |
| park | 公園 | inline:visual-places-town-09-park | place | 否 | 容易與 playground 混淆 | 改為樹、草地、長椅及遊樂設施 |
| playground | 操場 | inline:visual-classroom-12-playground | place | 否 | 容易與 park 混淆 | 改為遊具、球及活動中學生的校園場景 |
| supermarket | 超級市場 | inline:visual-places-town-05-supermarket | place | 否 | 不可只用購物車 | 改為貨架、商品及購物車的完整場景 |
| book | 書 | inline:visual-school-things-01-book | object | 否 | 原圖容易與 library 相同 | 改為單一本書、簡單背景 |
| library | 圖書館 | inline:visual-classroom-11-library | place | 否 | 必須表達閱讀場所 | 改為多排書架及閱讀座位 |
| bus | 公車 | inline:visual-transportation-02-bus | object | 否 | 不可與 bus stop 共用圖 | 改為單一車輛構圖 |
| bus stop | 公車站 | inline:visual-places-town-16-bus-stop | place | 否 | 必須表達候車地點 | 改為站牌、車輛及停靠區 |
| doctor | 醫師 | inline:visual-jobs-02-doctor | person | 否 | 不可與 hospital 共用醫療符號 | 改為配戴聽診器的人物 |
| hospital | 醫院 | inline:visual-places-town-02-hospital | place | 否 | 不可只用醫師人物 | 改為醫院建築及救護車入口 |
| teacher | 老師 | inline:visual-classroom-02-teacher | person | 否 | 不可與 classroom 共用教室圖 | 改為拿教材的老師人物 |
| tree | 樹 | inline:visual-plants-nature-01-tree | object | 否 | 不可與 forest 都只用樹圖 | 改為單獨一棵樹 |
| forest | 森林 | inline:visual-plants-nature-07-forest | place | 否 | 必須表達樹林範圍 | 改為多棵樹與林間背景 |
| chair | 椅子 | inline:visual-classroom-05-chair | object | 否 | 不可與 living room 共用家具圖 | 改為單獨一張椅子 |
| living room | 客廳 | inline:visual-rooms-home-04-living-room | place | 否 | 必須表達完整生活空間 | 改為沙發、電視與窗戶的完整場景 |

| garage | 車庫 | inline:visual-rooms-home-07-garage | place | 否 | 原圖與 car 共用車輛圖 | 改為房屋、車輛與工具的完整車庫 |
| floor | 地板 | inline:visual-rooms-home-13-floor | object | 否 | 原圖與桌面／地毯共用色塊 | 改為獨立地板表面紋理 |
| yard | 院子 | inline:visual-rooms-home-16-yard | place | 否 | 原圖與植物物件共用草圖 | 改為房屋外草地與植栽場景 |
| front door | 前門 | inline:visual-rooms-home-17-front-door | object | 否 | 原圖與一般 door 完全相同 | 加入向外入口方向標記 |
| back door | 後門 | inline:visual-rooms-home-18-back-door | object | 否 | 原圖與一般 door 完全相同 | 加入後方出口方向標記 |
| restaurant | 餐廳 | inline:visual-places-town-06-restaurant | place | 否 | 原圖與餐具物件共用 | 改為店員、餐桌、菜單與座位場景 |
| fire station | 消防局 | inline:visual-places-town-14-fire-station | place | 否 | 原圖與消防車物件共用 | 改為消防隊建築、車輛及出勤入口 |
| train station | 火車站 | inline:visual-places-town-15-train-station | place | 否 | 原圖與車站／列車圖過近 | 改為站體、列車與月臺軌道場景 |
## 不在目前 480 字詞庫的指定比較詞

`home`、`house`、`toilet`、`shop`、`food`、`meal` 不是目前詞庫中的獨立詞彙，因此沒有任意加入新詞或破壞既有 480 筆資料編號。日後若納入，必須先新增 object／place 或 group／scene 的明確差異，再通過同一套唯一性測試。
