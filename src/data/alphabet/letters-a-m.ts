import { buildLetter, type LetterSeed } from './factory'

const seeds: LetterSeed[] = [
  { letter: 'A', explanation: 'A 是第一個英文字母。字母名稱和單字裡的聲音不一定相同。', soundTip: '先認識短母音 A，常見於 apple、ant。A 在其他單字也可能有不同聲音。', soundAudio: 'The short A sound, as in apple and ant.', examples: [
    { word: 'apple', meaning: '蘋果', glyph: '🍎', sentence: 'I have an apple.', sentenceZh: '我有一顆蘋果。' },
    { word: 'ant', meaning: '螞蟻', glyph: '🐜', sentence: 'The ant is small.', sentenceZh: '這隻螞蟻很小。' },
  ] },
  { letter: 'B', explanation: 'B 是常見的子音字母，字母名稱和開頭聲要分開學。', soundTip: '合起雙唇再放開，聽 ball、bear 開頭的共同聲音。', soundAudio: 'The B sound, as in ball and bear.', examples: [
    { word: 'ball', meaning: '球', glyph: '⚽', sentence: 'The ball is red.', sentenceZh: '這顆球是紅色的。' },
    { word: 'bear', meaning: '熊', glyph: '🐻', sentence: 'I see a bear.', sentenceZh: '我看到一隻熊。' },
  ] },
  { letter: 'C', explanation: 'C 有不只一種常見發音；初學先聽 cat、cup 的開頭聲。', soundTip: 'cat、cup 的 C 聽起來像同一個清楚的短聲；在 city 等字裡會不同。', soundAudio: 'The common hard C sound, as in cat and cup.', additionalSounds: ['soft-c'], difficulty: 2, examples: [
    { word: 'cat', meaning: '貓', glyph: '🐱', sentence: 'The cat is happy.', sentenceZh: '這隻貓很開心。' },
    { word: 'cup', meaning: '杯子', glyph: '🥤', sentence: 'This is my cup.', sentenceZh: '這是我的杯子。' },
  ] },
  { letter: 'D', explanation: 'D 是常見的子音字母。', soundTip: '舌尖輕碰上方再放開，聽 dog、duck 開頭的共同聲音。', soundAudio: 'The D sound, as in dog and duck.', examples: [
    { word: 'dog', meaning: '狗', glyph: '🐶', sentence: 'The dog can run.', sentenceZh: '這隻狗會跑。' },
    { word: 'duck', meaning: '鴨子', glyph: '🦆', sentence: 'The duck is in the pond.', sentenceZh: '鴨子在池塘裡。' },
  ] },
  { letter: 'E', explanation: 'E 是母音字母，單字中可能有不同聲音。', soundTip: '先認識短母音 E，聽 egg、elephant 開頭的共同聲音。', soundAudio: 'The short E sound, as in egg and elephant.', examples: [
    { word: 'egg', meaning: '蛋', glyph: '🥚', sentence: 'I eat an egg.', sentenceZh: '我吃一顆蛋。' },
    { word: 'elephant', meaning: '大象', glyph: '🐘', sentence: 'The elephant is big.', sentenceZh: '這隻大象很大。' },
  ] },
  { letter: 'F', explanation: 'F 是可以拉長一點聽的子音字母。', soundTip: '上排牙齒輕碰下唇送氣，聽 fish、frog 開頭的共同聲音。', soundAudio: 'The F sound, as in fish and frog.', examples: [
    { word: 'fish', meaning: '魚', glyph: '🐟', sentence: 'The fish can swim.', sentenceZh: '魚會游泳。' },
    { word: 'frog', meaning: '青蛙', glyph: '🐸', sentence: 'The frog can jump.', sentenceZh: '青蛙會跳。' },
  ] },
  { letter: 'G', explanation: 'G 有不只一種常見發音；初學先聽 goat、gift 的開頭聲。', soundTip: 'goat、gift 的 G 聲音相同；在 giraffe 等字裡會不同。', soundAudio: 'The common hard G sound, as in goat and gift.', additionalSounds: ['soft-g'], difficulty: 2, examples: [
    { word: 'goat', meaning: '山羊', glyph: '🐐', sentence: 'The goat eats grass.', sentenceZh: '山羊吃草。' },
    { word: 'gift', meaning: '禮物', glyph: '🎁', sentence: 'This gift is for you.', sentenceZh: '這份禮物是給你的。' },
  ] },
  { letter: 'H', explanation: 'H 是常見的子音字母。', soundTip: '輕輕吐氣，聽 hat、house 開頭的共同聲音。', soundAudio: 'The H sound, as in hat and house.', examples: [
    { word: 'hat', meaning: '帽子', glyph: '🎩', sentence: 'My hat is blue.', sentenceZh: '我的帽子是藍色的。' },
    { word: 'house', meaning: '房子', glyph: '🏠', sentence: 'This is my house.', sentenceZh: '這是我的房子。' },
  ] },
  { letter: 'I', explanation: 'I 是母音字母，單字中可能有不同聲音。', soundTip: '先認識短母音 I，聽 igloo、insect 開頭的共同聲音。', soundAudio: 'The short I sound, as in igloo and insect.', examples: [
    { word: 'igloo', meaning: '冰屋', glyph: '🧊', sentence: 'The igloo is cold.', sentenceZh: '冰屋很冷。' },
    { word: 'insect', meaning: '昆蟲', glyph: '🐞', sentence: 'I see an insect.', sentenceZh: '我看到一隻昆蟲。' },
  ] },
  { letter: 'J', explanation: 'J 是常見的子音字母。', soundTip: '聽 jam、juice 開頭短而有力的共同聲音。', soundAudio: 'The J sound, as in jam and juice.', examples: [
    { word: 'jam', meaning: '果醬', glyph: '🫙', sentence: 'I like strawberry jam.', sentenceZh: '我喜歡草莓果醬。' },
    { word: 'juice', meaning: '果汁', glyph: '🧃', sentence: 'I drink orange juice.', sentenceZh: '我喝柳橙汁。' },
  ] },
  { letter: 'K', explanation: 'K 是常見的子音字母。', soundTip: '聽 kite、key 開頭清楚、短促的共同聲音。', soundAudio: 'The K sound, as in kite and key.', examples: [
    { word: 'kite', meaning: '風箏', glyph: '🪁', sentence: 'The kite is in the sky.', sentenceZh: '風箏在天空中。' },
    { word: 'key', meaning: '鑰匙', glyph: '🔑', sentence: 'This is my key.', sentenceZh: '這是我的鑰匙。' },
  ] },
  { letter: 'L', explanation: 'L 是常見的子音字母。', soundTip: '舌尖輕碰上排牙齒後方，聽 lion、lamp 開頭的共同聲音。', soundAudio: 'The L sound, as in lion and lamp.', examples: [
    { word: 'lion', meaning: '獅子', glyph: '🦁', sentence: 'The lion is strong.', sentenceZh: '獅子很強壯。' },
    { word: 'lamp', meaning: '檯燈', glyph: '💡', sentence: 'Turn on the lamp.', sentenceZh: '打開檯燈。' },
  ] },
  { letter: 'M', explanation: 'M 是常見的子音字母。', soundTip: '雙唇合起讓聲音從鼻腔出來，聽 moon、milk 開頭的共同聲音。', soundAudio: 'The M sound, as in moon and milk.', examples: [
    { word: 'moon', meaning: '月亮', glyph: '🌙', sentence: 'The moon is bright.', sentenceZh: '月亮很明亮。' },
    { word: 'milk', meaning: '牛奶', glyph: '🥛', sentence: 'I drink milk.', sentenceZh: '我喝牛奶。' },
  ] },
]

export const alphabetLettersAM = seeds.map((seed, index) => buildLetter(seed, index + 1))
