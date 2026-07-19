import type { CharacterMood } from '../../types'

export interface ScenarioStepTranslation {
  textZhTw: string
  correctReplyZhTw: string
  distractorZhTw: [string, string]
  hintZhTw: string
  emotion?: CharacterMood
}

export const scenarioTranslations: Record<string, [ScenarioStepTranslation, ScenarioStepTranslation, ScenarioStepTranslation]> = {
  'classroom-greeting': [
    { textZhTw: '早安！你叫什麼名字？', correctReplyZhTw: '早安！我叫 Mia。', distractorZhTw: ['晚安！明天見。', '我最喜歡的食物是米飯。'], hintZhTw: '用 Good morning 開頭。' },
    { textZhTw: '你今天好嗎？', correctReplyZhTw: '我很開心，謝謝你。', distractorZhTw: ['我八歲。', '它在我的書包裡。'], hintZhTw: '選擇一種感受。' },
    { textZhTw: '你想和我坐在一起嗎？', correctReplyZhTw: '好，謝謝你！', distractorZhTw: ['不，它是一枝鉛筆。', '我七點坐下。'], hintZhTw: '接受友善的邀請。' },
  ],
  'borrow-school-things': [
    { textZhTw: '糟糕！我找不到鉛筆。', correctReplyZhTw: '你可以借我的鉛筆。', distractorZhTw: ['你的鉛筆很藍。', '我放學後畫畫。'], hintZhTw: '把 Leo 需要的物品借給他。', emotion: 'surprised' },
    { textZhTw: '我也可以借你的橡皮擦嗎？', correctReplyZhTw: '當然可以，拿去吧。', distractorZhTw: ['橡皮擦在那下面。', '我昨天借了一本書。'], hintZhTw: '有禮貌地答應。' },
    { textZhTw: '謝謝你幫我。', correctReplyZhTw: '不客氣。', distractorZhTw: ['請打開窗戶。', '接著我需要一把尺。'], hintZhTw: '選擇回應 Thank you 的常用說法。' },
  ],
  'classmate-likes': [
    { textZhTw: '你放學後喜歡做什麼？', correctReplyZhTw: '我放學後喜歡畫畫。', distractorZhTw: ['我搭公車上學。', '我的畫在桌上。'], hintZhTw: '選擇你喜歡的活動。' },
    { textZhTw: '我喜歡足球。你會踢足球嗎？', correctReplyZhTw: '會，我和哥哥一起踢。', distractorZhTw: ['對，球是圓的。', '不，足球在廚房裡。'], hintZhTw: '回答這個是非問句。' },
    { textZhTw: '下課時間要一起玩嗎？', correctReplyZhTw: '好！我們一起玩吧。', distractorZhTw: ['下課時間是十點。', '我想喝一杯牛奶。'], hintZhTw: '接受同學的邀請。' },
  ],
  'pack-school-bag': [
    { textZhTw: '請把書放進書包。', correctReplyZhTw: '好，書已經在我的書包裡。', distractorZhTw: ['書在電視上。', '我晚餐後看書。'], hintZhTw: '說出書現在的位置。' },
    { textZhTw: '你有帶鉛筆和橡皮擦嗎？', correctReplyZhTw: '有，它們在我的鉛筆盒裡。', distractorZhTw: ['有，我的鉛筆是黃色的。', '沒有，我在家吃早餐。'], hintZhTw: '確認兩樣物品都放好了。' },
    { textZhTw: '我的書包整理好了！', correctReplyZhTw: '太好了！你全部都帶齊了。', distractorZhTw: ['校車非常大。', '請清理浴室。'], hintZhTw: '完成任務後鼓勵 Mia。', emotion: 'happy' },
  ],
  'family-breakfast': [
    { textZhTw: '早安！你想吃一顆蛋嗎？', correctReplyZhTw: '好，謝謝。我想吃一顆蛋。', distractorZhTw: ['蛋是圓形的。', '我很早就上床睡覺。'], hintZhTw: '有禮貌地接受早餐食物。' },
    { textZhTw: '你想喝什麼？', correctReplyZhTw: '請問可以給我一些牛奶嗎？', distractorZhTw: ['我放學後喝東西。', '杯子在桌上。'], hintZhTw: '開口要一種飲料。' },
    { textZhTw: '早餐準備好了，我們開動吧！', correctReplyZhTw: '謝謝你準備早餐！', distractorZhTw: ['請關上臥室。', '我的便當盒是藍色的。'], hintZhTw: '謝謝準備早餐的人。', emotion: 'happy' },
  ],
  'clean-bedroom': [
    { textZhTw: '請把書放到架子上。', correctReplyZhTw: '好，我會把書放到架子上。', distractorZhTw: ['這些書很有趣。', '我上學需要一本書。'], hintZhTw: '重複你要完成的動作。' },
    { textZhTw: '這個枕頭應該放在哪裡？', correctReplyZhTw: '把枕頭放在床上。', distractorZhTw: ['這個枕頭摸起來很柔軟。', '請打開大門。'], hintZhTw: '選擇枕頭正確的位置。' },
    { textZhTw: '房間現在看起來很乾淨。', correctReplyZhTw: '我們一起完成了！', distractorZhTw: ['燈在床的旁邊。', '我星期五清理鞋子。'], hintZhTw: '一起慶祝完成任務。', emotion: 'happy' },
  ],
  'supermarket-shopping': [
    { textZhTw: '不好意思，請問牛奶在哪裡？', correctReplyZhTw: '牛奶在果汁旁邊。', distractorZhTw: ['牛奶是我最喜歡的飲料。', '超級市場九點關門。'], hintZhTw: '說出商品的位置。' },
    { textZhTw: '你還需要其他東西嗎？', correctReplyZhTw: '需要，我要三顆蘋果。', distractorZhTw: ['蘋果有紅色和綠色。', '我昨天吃了一顆蘋果。'], hintZhTw: '說出購物清單上還需要的東西。' },
    { textZhTw: '我找到清單上的所有東西了。', correctReplyZhTw: '太好了！我們去結帳吧。', distractorZhTw: ['清單在我的口袋裡。', '我們可以在家煮晚餐。'], hintZhTw: '選擇購物完成後的下一個動作。', emotion: 'happy' },
  ],
  'birthday-party': [
    { textZhTw: '今天是我的生日！', correctReplyZhTw: 'Ben，生日快樂！', distractorZhTw: ['老師早安！', '蛋糕在桌上。'], hintZhTw: '送上生日祝福。', emotion: 'happy' },
    { textZhTw: '這份禮物是送給你的。', correctReplyZhTw: '謝謝你！我很喜歡。', distractorZhTw: ['我家裡有一份禮物。', '請把它放在窗戶旁邊。'], hintZhTw: '謝謝 Mia 送的禮物。' },
    { textZhTw: '你想吃一些生日蛋糕嗎？', correctReplyZhTw: '好，謝謝。它看起來很好吃！', distractorZhTw: ['不了，我的生日在五月。', '蛋糕上有七根蠟燭。'], hintZhTw: '有禮貌地接受蛋糕。' },
  ],
  'restaurant-order': [
    { textZhTw: '你好！你想吃什麼？', correctReplyZhTw: '我想要一份三明治，謝謝。', distractorZhTw: ['三明治在這一頁。', '我在學校吃午餐。'], hintZhTw: '有禮貌地點一種食物。' },
    { textZhTw: '你想喝什麼？', correctReplyZhTw: '請問可以給我一些水嗎？', distractorZhTw: ['運動後喝水很好。', '我的杯子在右邊。'], hintZhTw: '開口要一種飲料。' },
    { textZhTw: '餐點很好吃。', correctReplyZhTw: '請問可以給我們帳單嗎？', distractorZhTw: ['我會在家煮飯。', '餐廳裡有很多桌子。'], hintZhTw: '選擇離開前需要做的事。', emotion: 'happy' },
  ],
  'play-in-park': [
    { textZhTw: '你想在公園玩嗎？', correctReplyZhTw: '好！我們一起玩吧。', distractorZhTw: ['公園裡有很多樹。', '我昨天去了公園。'], hintZhTw: '接受朋友的邀請。' },
    { textZhTw: '我們要跑步還是玩球？', correctReplyZhTw: '我們先玩球吧。', distractorZhTw: ['球在長椅下面。', '我可以跑得很快。'], hintZhTw: '選擇一項活動。' },
    { textZhTw: '請在樹旁邊等我。', correctReplyZhTw: '好，我會在這裡等。', distractorZhTw: ['樹上有綠色的葉子。', '我現在需要一些水。'], hintZhTw: '表示你了解約定的地點。' },
  ],
  'ask-weather': [
    { textZhTw: '今天天氣如何？', correctReplyZhTw: '今天下雨而且有點涼。', distractorZhTw: ['雨在窗戶上。', '我喜歡放暑假。'], hintZhTw: '描述今天的天氣。' },
    { textZhTw: '我出門應該穿什麼？', correctReplyZhTw: '你需要一件雨衣。', distractorZhTw: ['你的外套在衣櫃裡。', '我穿藍色的鞋子。'], hintZhTw: '選擇下雨天適合的衣服。' },
    { textZhTw: '晚一點可以去外面玩嗎？', correctReplyZhTw: '可以，等雨停了就去。', distractorZhTw: ['我們昨天踢足球。', '公園在我家附近。'], hintZhTw: '依照天氣安排活動。' },
  ],
  'doctor-visit': [
    { textZhTw: 'Ben，你好。你覺得怎麼樣？', correctReplyZhTw: '我今天覺得不舒服。', distractorZhTw: ['我九歲。', '我是搭車來的。'], hintZhTw: '選擇一種身體感受。', emotion: 'encouraging' },
    { textZhTw: '哪裡會痛？', correctReplyZhTw: '我的肚子痛。', distractorZhTw: ['我的肚子在胸部下面。', '我七點吃早餐。'], hintZhTw: '說出疼痛的身體部位。' },
    { textZhTw: '請休息並喝一些水。', correctReplyZhTw: '好的，醫師，謝謝你。', distractorZhTw: ['水在我的書包裡。', '我放學後可以跑步。'], hintZhTw: '答應遵照醫師的建議。', emotion: 'encouraging' },
  ],
  'ask-directions': [
    { textZhTw: '不好意思，請問圖書館怎麼走？', correctReplyZhTw: '直走，然後在銀行左轉。', distractorZhTw: ['圖書館裡有很多書。', '我和爸爸去過銀行。'], hintZhTw: '選擇方向，而不是地點描述。' },
    { textZhTw: '你看到右手邊的超級市場嗎？', correctReplyZhTw: '有，我看到它在右邊。', distractorZhTw: ['有，我需要買一些牛奶。', '超級市場非常大。'], hintZhTw: '確認方向是否正確。' },
    { textZhTw: '圖書館在公園旁邊嗎？', correctReplyZhTw: '對，它就在公園旁邊。', distractorZhTw: ['公園裡有一座遊樂場。', '我喜歡在圖書館看書。'], hintZhTw: '回答地點位置的問題。' },
  ],
}

export function translationsForScenario(scenarioId: string) {
  const translations = scenarioTranslations[scenarioId]
  if (!translations) throw new Error(`缺少 ${scenarioId} 的繁中情境翻譯`)
  return translations
}
