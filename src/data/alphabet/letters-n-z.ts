import { buildLetter, type LetterSeed } from './factory'

const seeds: LetterSeed[] = [
  { letter: 'N', explanation: 'N 是常見的子音字母。', soundTip: '舌尖靠近上方，讓聲音從鼻腔出來，聽 nest、nose。', soundAudio: 'The N sound, as in nest and nose.', examples: [
    { word: 'nest', meaning: '鳥巢', glyph: '🪺', sentence: 'The bird is in the nest.', sentenceZh: '鳥在鳥巢裡。' },
    { word: 'nose', meaning: '鼻子', glyph: '👃', sentence: 'Touch your nose.', sentenceZh: '摸摸你的鼻子。', visualType: 'person' },
  ] },
  { letter: 'O', explanation: 'O 是母音字母，單字中可能有不同聲音。', soundTip: '先認識短母音 O，聽 octopus、orange 開頭的共同聲音。', soundAudio: 'The short O sound, as in octopus and orange.', examples: [
    { word: 'octopus', meaning: '章魚', glyph: '🐙', sentence: 'The octopus has eight arms.', sentenceZh: '章魚有八隻腕。' },
    { word: 'orange', meaning: '柳橙', glyph: '🍊', sentence: 'The orange is sweet.', sentenceZh: '這顆柳橙很甜。' },
  ] },
  { letter: 'P', explanation: 'P 是常見的子音字母。', soundTip: '雙唇先合起再輕輕送氣，聽 pig、pen 開頭的共同聲音。', soundAudio: 'The P sound, as in pig and pen.', examples: [
    { word: 'pig', meaning: '豬', glyph: '🐷', sentence: 'The pig is pink.', sentenceZh: '這隻豬是粉紅色的。' },
    { word: 'pen', meaning: '筆', glyph: '🖊️', sentence: 'I have a pen.', sentenceZh: '我有一枝筆。' },
  ] },
  { letter: 'Q', explanation: 'Q 在英文裡常和 U 一起出現，例如 queen、quilt。', soundTip: '先觀察 qu 的字首組合，聽 queen、quilt 的共同開頭。', soundAudio: 'The Q U sound, as in queen and quilt.', difficulty: 2, examples: [
    { word: 'queen', meaning: '皇后', glyph: '👑', sentence: 'The queen has a crown.', sentenceZh: '皇后戴著皇冠。', visualType: 'person' },
    { word: 'quilt', meaning: '被子', glyph: '🛏️', sentence: 'The quilt is warm.', sentenceZh: '這床被子很溫暖。' },
  ] },
  { letter: 'R', explanation: 'R 是常見的子音字母。', soundTip: '舌頭不碰上顎，聽 rabbit、rain 開頭的共同聲音。', soundAudio: 'The R sound, as in rabbit and rain.', examples: [
    { word: 'rabbit', meaning: '兔子', glyph: '🐰', sentence: 'The rabbit can hop.', sentenceZh: '兔子會跳。' },
    { word: 'rain', meaning: '雨', glyph: '🌧️', sentence: 'I see rain outside.', sentenceZh: '我看到外面在下雨。', visualType: 'concept' },
  ] },
  { letter: 'S', explanation: 'S 是可以拉長一點聽的子音字母。', soundTip: '讓氣流從牙齒間通過，聽 sun、sock 開頭的共同聲音。', soundAudio: 'The S sound, as in sun and sock.', examples: [
    { word: 'sun', meaning: '太陽', glyph: '☀️', sentence: 'The sun is bright.', sentenceZh: '太陽很明亮。', visualType: 'concept' },
    { word: 'sock', meaning: '襪子', glyph: '🧦', sentence: 'I found my sock.', sentenceZh: '我找到我的襪子了。' },
  ] },
  { letter: 'T', explanation: 'T 是常見的子音字母。', soundTip: '舌尖輕碰上方再快速放開，聽 turtle、table。', soundAudio: 'The T sound, as in turtle and table.', examples: [
    { word: 'turtle', meaning: '烏龜', glyph: '🐢', sentence: 'The turtle walks slowly.', sentenceZh: '烏龜慢慢地走。' },
    { word: 'table', meaning: '桌子', glyph: '🪑', sentence: 'The book is on the table.', sentenceZh: '書在桌上。' },
  ] },
  { letter: 'U', explanation: 'U 是母音字母，單字中可能有不同聲音。', soundTip: '先認識短母音 U，聽 umbrella、up 開頭的共同聲音。', soundAudio: 'The short U sound, as in umbrella and up.', examples: [
    { word: 'umbrella', meaning: '雨傘', glyph: '☂️', sentence: 'I have an umbrella.', sentenceZh: '我有一把雨傘。' },
    { word: 'up', meaning: '向上', glyph: '⬆️', sentence: 'Look up at the sky.', sentenceZh: '抬頭看看天空。', visualType: 'action' },
  ] },
  { letter: 'V', explanation: 'V 是常見的子音字母。', soundTip: '上排牙齒輕碰下唇並讓喉嚨震動，聽 van、violin。', soundAudio: 'The V sound, as in van and violin.', difficulty: 2, examples: [
    { word: 'van', meaning: '廂型車', glyph: '🚐', sentence: 'The van is white.', sentenceZh: '這台廂型車是白色的。' },
    { word: 'violin', meaning: '小提琴', glyph: '🎻', sentence: 'She plays the violin.', sentenceZh: '她拉小提琴。' },
  ] },
  { letter: 'W', explanation: 'W 是常見的子音字母，字母名稱有三個音節。', soundTip: '嘴唇先圓再放開，聽 watch、window 開頭的共同聲音。', soundAudio: 'The W sound, as in watch and window.', examples: [
    { word: 'watch', meaning: '手錶', glyph: '⌚', sentence: 'My watch is new.', sentenceZh: '我的手錶是新的。' },
    { word: 'window', meaning: '窗戶', glyph: '🪟', sentence: 'Open the window.', sentenceZh: '打開窗戶。' },
  ] },
  { letter: 'X', explanation: 'X 常出現在單字中間或字尾，例如 box、fox；它也可能有其他用法。', soundTip: '先聽 box、fox 字尾共同的聲音，不把字母名稱當作音素。', soundAudio: 'The common X sound at the end of box and fox.', additionalSounds: ['initial-x'], difficulty: 3, examples: [
    { word: 'box', meaning: '盒子', glyph: '📦', sentence: 'The toy is in the box.', sentenceZh: '玩具在盒子裡。', position: 'final' },
    { word: 'fox', meaning: '狐狸', glyph: '🦊', sentence: 'The fox is quick.', sentenceZh: '這隻狐狸動作很快。', position: 'final' },
  ] },
  { letter: 'Y', explanation: 'Y 可以當子音，也可能在單字中像母音一樣使用。', soundTip: '初學先聽 yo-yo、yellow 開頭的共同聲音。', soundAudio: 'The consonant Y sound, as in yo-yo and yellow.', additionalSounds: ['vowel-y'], difficulty: 3, examples: [
    { word: 'yo-yo', meaning: '溜溜球', glyph: '🪀', sentence: 'I can play with a yo-yo.', sentenceZh: '我會玩溜溜球。' },
    { word: 'yellow', meaning: '黃色', glyph: '🟡', sentence: 'The flower is yellow.', sentenceZh: '這朵花是黃色的。', visualType: 'concept' },
  ] },
  { letter: 'Z', explanation: 'Z 是英文字母表的最後一個字母。', soundTip: '讓氣流通過並讓喉嚨震動，聽 zebra、zoo 開頭的共同聲音。', soundAudio: 'The Z sound, as in zebra and zoo.', examples: [
    { word: 'zebra', meaning: '斑馬', glyph: '🦓', sentence: 'The zebra has stripes.', sentenceZh: '斑馬有條紋。' },
    { word: 'zoo', meaning: '動物園', glyph: '🦒', sentence: 'We go to the zoo.', sentenceZh: '我們去動物園。', visualType: 'place' },
  ] },
]

export const alphabetLettersNZ = seeds.map((seed, index) => buildLetter(seed, index + 14))
