import type { PartOfSpeech } from '../../types'

export type VocabularySeed = [word: string, zhTW: string, visual: string, partOfSpeech?: PartOfSpeech]

export interface ThemeSeeds {
  themeId: string
  items: VocabularySeed[]
}

export const vocabularySeedsA: ThemeSeeds[] = [
  {
    themeId: 'colors',
    items: [
      ['red', '紅色', '🔴', 'adjective'], ['blue', '藍色', '🔵', 'adjective'], ['yellow', '黃色', '🟡', 'adjective'], ['green', '綠色', '🟢', 'adjective'],
      ['orange', '橘色', '🟠', 'adjective'], ['purple', '紫色', '🟣', 'adjective'], ['pink', '粉紅色', '🌸', 'adjective'], ['brown', '棕色', '🟤', 'adjective'],
      ['black', '黑色', '⚫', 'adjective'], ['white', '白色', '⚪', 'adjective'], ['gray', '灰色', '🌫️', 'adjective'], ['gold', '金色', '🥇', 'adjective'],
      ['silver', '銀色', '🥈', 'adjective'], ['navy', '深藍色', '🌌', 'adjective'], ['beige', '米色', '🧸', 'adjective'], ['turquoise', '綠松色', '🩵', 'adjective'],
      ['violet', '紫羅蘭色', '💜', 'adjective'], ['indigo', '靛青色', '🔷', 'adjective'], ['maroon', '栗紅色', '🍒', 'adjective'], ['colorful', '色彩繽紛的', '🌈', 'adjective'],
    ],
  },
  {
    themeId: 'shapes',
    items: [
      ['circle', '圓形', '⚪'], ['square', '正方形', '🟨'], ['triangle', '三角形', '🔺'], ['rectangle', '長方形', '▭'],
      ['oval', '橢圓形', '🥚'], ['star', '星形', '⭐'], ['heart', '心形', '💗'], ['diamond', '菱形', '🔶'],
      ['line', '線', '➖'], ['curve', '曲線', '〰️'], ['cube', '立方體', '🧊'], ['sphere', '球體', '🌐'],
      ['cone', '圓錐體', '🔻'], ['cylinder', '圓柱體', '🥫'], ['pentagon', '五邊形', '⬠'], ['hexagon', '六邊形', '⬡'],
      ['octagon', '八邊形', '🛑'], ['semicircle', '半圓形', '🌗'], ['spiral', '螺旋形', '🌀'], ['cross', '十字形', '✚'],
    ],
  },
  {
    themeId: 'numbers-time',
    items: [
      ['one', '一', '1️⃣', 'other'], ['two', '二', '2️⃣', 'other'], ['three', '三', '3️⃣', 'other'], ['four', '四', '4️⃣', 'other'],
      ['five', '五', '5️⃣', 'other'], ['six', '六', '6️⃣', 'other'], ['seven', '七', '7️⃣', 'other'], ['eight', '八', '8️⃣', 'other'],
      ['nine', '九', '9️⃣', 'other'], ['ten', '十', '🔟', 'other'], ['morning', '早上', '🌅'], ['afternoon', '下午', '☀️'],
      ['evening', '傍晚', '🌇'], ['night', '夜晚', '🌙'], ['today', '今天', '📅', 'adverb'], ['tomorrow', '明天', '➡️', 'adverb'],
      ['yesterday', '昨天', '⬅️', 'adverb'], ['noon', '中午', '🕛'], ['midnight', '午夜', '🌃'], ["o'clock", '整點', '🕒', 'phrase'],
    ],
  },
  {
    themeId: 'family-people',
    items: [
      ['mother', '媽媽', '👩'], ['father', '爸爸', '👨'], ['sister', '姊妹', '👧'], ['brother', '兄弟', '👦'],
      ['grandmother', '祖母／外祖母', '👵'], ['grandfather', '祖父／外祖父', '👴'], ['aunt', '阿姨／姑姑', '👩‍🦱'], ['uncle', '叔叔／舅舅', '👨‍🦱'],
      ['cousin', '堂／表兄弟姊妹', '🧒'], ['baby', '嬰兒', '👶'], ['child', '小孩', '🧒'], ['parents', '父母', '👨‍👩‍👧'],
      ['family', '家人', '👪'], ['friend', '朋友', '🤝'], ['neighbor', '鄰居', '🏘️'], ['boy', '男孩', '👦'],
      ['girl', '女孩', '👧'], ['man', '男人', '👨'], ['woman', '女人', '👩'], ['people', '人們', '👥'],
    ],
  },
  {
    themeId: 'body',
    items: [
      ['head', '頭', '🙂'], ['face', '臉', '😀'], ['hair', '頭髮', '💇'], ['eye', '眼睛', '👁️'],
      ['ear', '耳朵', '👂'], ['nose', '鼻子', '👃'], ['mouth', '嘴巴', '👄'], ['tooth', '牙齒', '🦷'],
      ['neck', '脖子', '🧣'], ['shoulder', '肩膀', '🤷'], ['arm', '手臂', '💪'], ['hand', '手', '✋'],
      ['finger', '手指', '☝️'], ['leg', '腿', '🦵'], ['knee', '膝蓋', '🦵'], ['foot', '腳', '🦶'],
      ['toe', '腳趾', '🦶'], ['back', '背部', '🔙'], ['stomach', '肚子', '🤰'], ['skin', '皮膚', '🖐️'],
    ],
  },
  {
    themeId: 'feelings',
    items: [
      ['happy', '開心的', '😊', 'adjective'], ['sad', '難過的', '😢', 'adjective'], ['angry', '生氣的', '😠', 'adjective'], ['tired', '疲累的', '😫', 'adjective'],
      ['hungry', '餓的', '😋', 'adjective'], ['thirsty', '口渴的', '🥤', 'adjective'], ['scared', '害怕的', '😨', 'adjective'], ['excited', '興奮的', '🤩', 'adjective'],
      ['surprised', '驚訝的', '😮', 'adjective'], ['bored', '無聊的', '🥱', 'adjective'], ['shy', '害羞的', '☺️', 'adjective'], ['proud', '驕傲的', '😌', 'adjective'],
      ['worried', '擔心的', '😟', 'adjective'], ['calm', '平靜的', '😌', 'adjective'], ['sick', '生病的', '🤒', 'adjective'], ['fine', '還不錯的', '🙂', 'adjective'],
      ['great', '很棒的', '😄', 'adjective'], ['sleepy', '想睡的', '😴', 'adjective'], ['lonely', '孤單的', '🫥', 'adjective'], ['loved', '被愛的', '🥰', 'adjective'],
    ],
  },
  {
    themeId: 'classroom',
    items: [
      ['classroom', '教室', '🏫'], ['teacher', '老師', '🧑‍🏫'], ['student', '學生', '🧑‍🎓'], ['desk', '書桌', '🪑'],
      ['chair', '椅子', '🪑'], ['board', '黑板／白板', '📋'], ['door', '門', '🚪'], ['window', '窗戶', '🪟'],
      ['clock', '時鐘', '🕐'], ['computer', '電腦', '💻'], ['library', '圖書館', '📚'], ['playground', '操場', '🛝'],
      ['hallway', '走廊', '🚶'], ['office', '辦公室', '🏢'], ['gym', '體育館', '🏀'], ['cafeteria', '餐廳', '🍽️'],
      ['restroom', '洗手間', '🚻'], ['lesson', '課程', '📖'], ['homework', '家庭作業', '📝'], ['bell', '鈴', '🔔'],
    ],
  },
  {
    themeId: 'school-things',
    items: [
      ['book', '書', '📘'], ['notebook', '筆記本', '📓'], ['pencil', '鉛筆', '✏️'], ['pen', '原子筆', '🖊️'],
      ['eraser', '橡皮擦', '▰'], ['ruler', '尺', '📏'], ['scissors', '剪刀', '✂️'], ['glue', '膠水', '🧴'],
      ['paper', '紙', '📄'], ['crayon', '蠟筆', '🖍️'], ['marker', '彩色筆', '🖊️'], ['backpack', '書包', '🎒'],
      ['pencil case', '鉛筆盒', '🧰'], ['lunch box', '便當盒', '🍱'], ['textbook', '課本', '📕'], ['dictionary', '字典', '📖'],
      ['worksheet', '學習單', '📃'], ['calendar', '月曆', '🗓️'], ['map', '地圖', '🗺️'], ['calculator', '計算機', '🧮'],
    ],
  },
  {
    themeId: 'rooms-home',
    items: [
      ['bedroom', '臥室', '🛏️'], ['bathroom', '浴室', '🛁'], ['kitchen', '廚房', '🍳'], ['living room', '客廳', '🛋️'],
      ['dining room', '飯廳', '🍽️'], ['garden', '花園', '🌷'], ['garage', '車庫', '🚗'], ['balcony', '陽台', '🏙️'],
      ['study room', '書房', '📚'], ['laundry room', '洗衣間', '🧺'], ['hall', '大廳', '🏛️'], ['stairs', '樓梯', '🪜'],
      ['floor', '地板', '🟫'], ['wall', '牆', '🧱'], ['roof', '屋頂', '🏠'], ['yard', '院子', '🌿'],
      ['front door', '前門', '🚪'], ['back door', '後門', '🚪'], ['upstairs', '樓上', '⬆️', 'adverb'], ['downstairs', '樓下', '⬇️', 'adverb'],
    ],
  },
  {
    themeId: 'furniture-appliances',
    items: [
      ['bed', '床', '🛏️'], ['sofa', '沙發', '🛋️'], ['table', '桌子', '🪑'], ['armchair', '扶手椅', '🪑'],
      ['lamp', '燈', '💡'], ['television', '電視', '📺'], ['refrigerator', '冰箱', '🧊'], ['stove', '爐子', '🔥'],
      ['oven', '烤箱', '♨️'], ['microwave', '微波爐', '📦'], ['fan', '電風扇', '🌀'], ['air conditioner', '冷氣機', '❄️'],
      ['washing machine', '洗衣機', '🫧'], ['mirror', '鏡子', '🪞'], ['shelf', '架子', '🗄️'], ['closet', '衣櫥', '🚪'],
      ['drawer', '抽屜', '🗃️'], ['rug', '地毯', '🟫'], ['vacuum cleaner', '吸塵器', '🧹'], ['dishwasher', '洗碗機', '🍽️'],
    ],
  },
  {
    themeId: 'food',
    items: [
      ['apple', '蘋果', '🍎'], ['banana', '香蕉', '🍌'], ['orange', '柳橙', '🍊'], ['grape', '葡萄', '🍇'],
      ['watermelon', '西瓜', '🍉'], ['strawberry', '草莓', '🍓'], ['bread', '麵包', '🍞'], ['rice', '飯', '🍚'],
      ['noodles', '麵', '🍜'], ['dumpling', '水餃', '🥟'], ['sandwich', '三明治', '🥪'], ['egg', '蛋', '🥚'],
      ['cheese', '起司', '🧀'], ['chicken', '雞肉', '🍗'], ['fish', '魚肉', '🐟'], ['beef', '牛肉', '🥩'],
      ['pork', '豬肉', '🥓'], ['soup', '湯', '🥣'], ['salad', '沙拉', '🥗'], ['pizza', '披薩', '🍕'],
    ],
  },
  {
    themeId: 'drinks',
    items: [
      ['water', '水', '💧'], ['milk', '牛奶', '🥛'], ['juice', '果汁', '🧃'], ['tea', '茶', '🍵'],
      ['coffee', '咖啡', '☕'], ['lemonade', '檸檬汁', '🍋'], ['soda', '汽水', '🥤'], ['hot chocolate', '熱巧克力', '☕'],
      ['soy milk', '豆漿', '🥛'], ['milkshake', '奶昔', '🥤'], ['smoothie', '冰沙', '🧋'], ['coconut water', '椰子水', '🥥'],
      ['grape juice', '葡萄汁', '🍇'], ['apple juice', '蘋果汁', '🍎'], ['orange juice', '柳橙汁', '🍊'], ['iced tea', '冰茶', '🧊'],
      ['warm milk', '溫牛奶', '🥛'], ['yogurt drink', '優酪乳', '🧴'], ['sparkling water', '氣泡水', '🫧'], ['herbal tea', '花草茶', '🌿'],
    ],
  },
]
