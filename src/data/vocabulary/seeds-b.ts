import type { ThemeSeeds } from './seeds-a'

export const vocabularySeedsB: ThemeSeeds[] = [
  {
    themeId: 'clothes',
    items: [
      ['shirt', '襯衫', '👔'], ['T-shirt', 'T 恤', '👕'], ['pants', '長褲', '👖'], ['shorts', '短褲', '🩳'],
      ['skirt', '裙子', '👗'], ['dress', '洋裝', '👗'], ['jacket', '夾克', '🧥'], ['coat', '外套', '🧥'],
      ['sweater', '毛衣', '🧶'], ['socks', '襪子', '🧦'], ['shoes', '鞋子', '👟'], ['hat', '帽子', '🎩'],
      ['cap', '鴨舌帽', '🧢'], ['gloves', '手套', '🧤'], ['scarf', '圍巾', '🧣'], ['belt', '皮帶', '〰️'],
      ['uniform', '制服', '🎽'], ['raincoat', '雨衣', '🧥'], ['pajamas', '睡衣', '🥱'], ['boots', '靴子', '🥾'],
    ],
  },
  {
    themeId: 'daily-routines',
    items: [
      ['wake up', '醒來', '⏰', 'phrase'], ['get up', '起床', '🛏️', 'phrase'], ['brush my teeth', '刷牙', '🪥', 'phrase'], ['wash my face', '洗臉', '🧼', 'phrase'],
      ['take a shower', '洗澡', '🚿', 'phrase'], ['get dressed', '穿好衣服', '👕', 'phrase'], ['eat breakfast', '吃早餐', '🥪', 'phrase'], ['go to school', '去上學', '🏫', 'phrase'],
      ['have lunch', '吃午餐', '🍱', 'phrase'], ['go home', '回家', '🏠', 'phrase'], ['do homework', '寫作業', '📝', 'phrase'], ['play outside', '在戶外玩', '🛝', 'phrase'],
      ['eat dinner', '吃晚餐', '🍽️', 'phrase'], ['read a book', '讀書', '📖', 'phrase'], ['watch television', '看電視', '📺', 'phrase'], ['clean my room', '整理房間', '🧹', 'phrase'],
      ['go to bed', '上床睡覺', '🌙', 'phrase'], ['sleep well', '睡得好', '😴', 'phrase'], ['make my bed', '整理床鋪', '🛏️', 'phrase'], ['pack my bag', '整理書包', '🎒', 'phrase'],
    ],
  },
  {
    themeId: 'animals',
    items: [
      ['dog', '狗', '🐶'], ['cat', '貓', '🐱'], ['bird', '鳥', '🐦'], ['fish', '魚', '🐟'],
      ['rabbit', '兔子', '🐰'], ['hamster', '倉鼠', '🐹'], ['turtle', '烏龜', '🐢'], ['frog', '青蛙', '🐸'],
      ['duck', '鴨子', '🦆'], ['chicken', '雞', '🐔'], ['cow', '牛', '🐄'], ['pig', '豬', '🐷'],
      ['horse', '馬', '🐴'], ['sheep', '綿羊', '🐑'], ['goat', '山羊', '🐐'], ['lion', '獅子', '🦁'],
      ['tiger', '老虎', '🐯'], ['elephant', '大象', '🐘'], ['monkey', '猴子', '🐒'], ['panda', '貓熊', '🐼'],
    ],
  },
  {
    themeId: 'plants-nature',
    items: [
      ['tree', '樹', '🌳'], ['flower', '花', '🌼'], ['grass', '草', '🌱'], ['leaf', '葉子', '🍃'],
      ['seed', '種子', '🌰'], ['plant', '植物', '🪴'], ['forest', '森林', '🌲'], ['river', '河流', '🏞️'],
      ['lake', '湖', '🌊'], ['mountain', '山', '⛰️'], ['hill', '小山丘', '🌄'], ['rock', '岩石', '🪨'],
      ['sky', '天空', '🌤️'], ['cloud', '雲', '☁️'], ['sun', '太陽', '☀️'], ['moon', '月亮', '🌙'],
      ['starlight', '星光', '✨'], ['beach', '海灘', '🏖️'], ['ocean', '海洋', '🌊'], ['field', '田野', '🌾'],
    ],
  },
  {
    themeId: 'weather-seasons',
    items: [
      ['sunny', '晴朗的', '☀️', 'adjective'], ['rainy', '下雨的', '🌧️', 'adjective'], ['cloudy', '多雲的', '☁️', 'adjective'], ['windy', '有風的', '🌬️', 'adjective'],
      ['snowy', '下雪的', '🌨️', 'adjective'], ['hot', '炎熱的', '🥵', 'adjective'], ['cold', '寒冷的', '🥶', 'adjective'], ['warm', '溫暖的', '🌤️', 'adjective'],
      ['cool', '涼爽的', '🍃', 'adjective'], ['spring', '春天', '🌸'], ['summer', '夏天', '🏖️'], ['autumn', '秋天', '🍂'],
      ['winter', '冬天', '⛄'], ['storm', '暴風雨', '⛈️'], ['rainbow', '彩虹', '🌈'], ['fog', '霧', '🌫️'],
      ['thunder', '雷聲', '🌩️'], ['lightning', '閃電', '⚡'], ['season', '季節', '🗓️'], ['weather', '天氣', '🌦️'],
    ],
  },
  {
    themeId: 'transportation',
    items: [
      ['car', '汽車', '🚗'], ['bus', '公車', '🚌'], ['train', '火車', '🚆'], ['bicycle', '腳踏車', '🚲'],
      ['scooter', '滑板車', '🛴'], ['motorcycle', '機車', '🏍️'], ['truck', '卡車', '🚚'], ['taxi', '計程車', '🚕'],
      ['airplane', '飛機', '✈️'], ['boat', '小船', '🚤'], ['ship', '船艦', '🚢'], ['subway', '捷運', '🚇'],
      ['helicopter', '直升機', '🚁'], ['van', '廂型車', '🚐'], ['ambulance', '救護車', '🚑'], ['fire engine', '消防車', '🚒'],
      ['school bus', '校車', '🚌'], ['station', '車站', '🚉'], ['traffic light', '紅綠燈', '🚦'], ['road', '道路', '🛣️'],
    ],
  },
  {
    themeId: 'places-town',
    items: [
      ['school', '學校', '🏫'], ['hospital', '醫院', '🏥'], ['bank', '銀行', '🏦'], ['post office', '郵局', '📮'],
      ['supermarket', '超級市場', '🛒'], ['restaurant', '餐廳', '🍽️'], ['bakery', '麵包店', '🥐'], ['library', '公共圖書館', '📚'],
      ['park', '公園', '🌳'], ['zoo', '動物園', '🦒'], ['museum', '博物館', '🏛️'], ['bookstore', '書店', '📚'],
      ['police station', '警察局', '🚓'], ['fire station', '消防局', '🚒'], ['train station', '火車站', '🚉'], ['bus stop', '公車站', '🚏'],
      ['airport', '機場', '🛫'], ['hotel', '旅館', '🏨'], ['market', '市場', '🧺'], ['cinema', '電影院', '🎬'],
    ],
  },
  {
    themeId: 'sports-hobbies',
    items: [
      ['soccer', '足球', '⚽'], ['basketball', '籃球', '🏀'], ['baseball', '棒球', '⚾'], ['tennis', '網球', '🎾'],
      ['volleyball', '排球', '🏐'], ['badminton', '羽球', '🏸'], ['swimming', '游泳', '🏊'], ['running', '跑步', '🏃'],
      ['cycling', '騎腳踏車', '🚴'], ['dancing', '跳舞', '💃'], ['singing', '唱歌', '🎤'], ['drawing', '畫圖', '🎨'],
      ['painting', '繪畫', '🖼️'], ['reading', '閱讀', '📖'], ['cooking', '烹飪', '🧑‍🍳'], ['hiking', '健行', '🥾'],
      ['camping', '露營', '⛺'], ['fishing', '釣魚', '🎣'], ['chess', '西洋棋', '♟️'], ['photography', '攝影', '📷'],
    ],
  },
  {
    themeId: 'jobs',
    items: [
      ['teacher', '學校老師', '🧑‍🏫'], ['doctor', '醫師', '🧑‍⚕️'], ['nurse', '護理師', '🧑‍⚕️'], ['police officer', '警察', '👮'],
      ['firefighter', '消防員', '🧑‍🚒'], ['farmer', '農夫', '🧑‍🌾'], ['cook', '廚師', '🧑‍🍳'], ['baker', '烘焙師', '🥖'],
      ['driver', '駕駛', '🧑‍✈️'], ['pilot', '飛行員', '🧑‍✈️'], ['artist', '藝術家', '🧑‍🎨'], ['singer', '歌手', '🎤'],
      ['dancer', '舞者', '💃'], ['writer', '作家', '✍️'], ['dentist', '牙醫', '🦷'], ['vet', '獸醫', '🐾'],
      ['engineer', '工程師', '🧑‍💻'], ['mail carrier', '郵差', '📬'], ['shopkeeper', '店員', '🛍️'], ['scientist', '科學家', '🧑‍🔬'],
    ],
  },
  {
    themeId: 'common-verbs',
    items: [
      ['eat', '吃', '🍽️', 'verb'], ['drink', '喝', '🥤', 'verb'], ['sleep', '睡覺', '😴', 'verb'], ['run', '跑', '🏃', 'verb'],
      ['walk', '走路', '🚶', 'verb'], ['jump', '跳', '🤸', 'verb'], ['sit', '坐', '🪑', 'verb'], ['stand', '站', '🧍', 'verb'],
      ['read', '閱讀', '📖', 'verb'], ['write', '寫', '✍️', 'verb'], ['speak', '說', '🗣️', 'verb'], ['listen', '聽', '👂', 'verb'],
      ['look', '看', '👀', 'verb'], ['see', '看見', '👁️', 'verb'], ['hear', '聽見', '👂', 'verb'], ['open', '打開', '📂', 'verb'],
      ['close', '關上', '📕', 'verb'], ['give', '給', '🎁', 'verb'], ['take', '拿取', '🤲', 'verb'], ['help', '幫助', '🤝', 'verb'],
    ],
  },
  {
    themeId: 'adjectives-opposites',
    items: [
      ['big', '大的', '🐘', 'adjective'], ['small', '小的', '🐭', 'adjective'], ['tall', '高的', '🦒', 'adjective'], ['short', '矮／短的', '🐢', 'adjective'],
      ['long', '長的', '📏', 'adjective'], ['fast', '快的', '⚡', 'adjective'], ['slow', '慢的', '🐌', 'adjective'], ['old', '老／舊的', '🕰️', 'adjective'],
      ['young', '年輕的', '🌱', 'adjective'], ['new', '新的', '✨', 'adjective'], ['clean', '乾淨的', '🫧', 'adjective'], ['dirty', '髒的', '🧹', 'adjective'],
      ['easy', '容易的', '🙂', 'adjective'], ['difficult', '困難的', '🧩', 'adjective'], ['loud', '大聲的', '📣', 'adjective'], ['quiet', '安靜的', '🤫', 'adjective'],
      ['strong', '強壯的', '💪', 'adjective'], ['weak', '虛弱的', '🪶', 'adjective'], ['heavy', '重的', '🏋️', 'adjective'], ['light', '輕的', '🎈', 'adjective'],
    ],
  },
  {
    themeId: 'positions-phrases',
    items: [
      ['in', '在裡面', '📥', 'preposition'], ['on', '在上面', '🔝', 'preposition'], ['under', '在下方', '⬇️', 'preposition'], ['over', '在上方越過', '⬆️', 'preposition'],
      ['next to', '在旁邊', '↔️', 'preposition'], ['between', '在中間', '⏺️', 'preposition'], ['behind', '在後面', '🔙', 'preposition'], ['in front of', '在前面', '🔜', 'preposition'],
      ['near', '在附近', '📍', 'preposition'], ['far', '遙遠的', '🔭', 'adjective'], ['left', '左邊', '⬅️', 'adverb'], ['right', '右邊', '➡️', 'adverb'],
      ['up', '向上', '⬆️', 'adverb'], ['down', '向下', '⬇️', 'adverb'], ['here', '這裡', '📌', 'adverb'], ['there', '那裡', '👉', 'adverb'],
      ['inside', '在內部', '📦', 'adverb'], ['outside', '在外面', '🏞️', 'adverb'], ['please', '請', '🙏', 'phrase'], ['thank you', '謝謝你', '💛', 'phrase'],
    ],
  },
]
