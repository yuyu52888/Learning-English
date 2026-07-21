import type { CvcWord, LearningImageAsset } from '../../types'

const palette: LearningImageAsset['palette'][] = ['green', 'yellow', 'blue', 'orange', 'purple']

const seeds: [string, string, string, string, string, string][] = [
  ['cat', 'c', 'a', 't', '貓', '🐱'], ['bat', 'b', 'a', 't', '蝙蝠', '🦇'], ['map', 'm', 'a', 'p', '地圖', '🗺️'],
  ['bed', 'b', 'e', 'd', '床', '🛏️'], ['pen', 'p', 'e', 'n', '筆', '🖊️'], ['pig', 'p', 'i', 'g', '豬', '🐷'],
  ['sit', 's', 'i', 't', '坐下', '🪑'], ['dog', 'd', 'o', 'g', '狗', '🐶'], ['box', 'b', 'o', 'x', '盒子', '📦'],
  ['sun', 's', 'u', 'n', '太陽', '☀️'], ['cup', 'c', 'u', 'p', '杯子', '🥤'], ['bus', 'b', 'u', 's', '公車', '🚌'],
]

const pronunciations: Record<string, string> = {
  cat: '/kæt/', bat: '/bæt/', map: '/mæp/', bed: '/bɛd/', pen: '/pɛn/', pig: '/pɪɡ/',
  sit: '/sɪt/', dog: '/dɔɡ/', box: '/bɑks/', sun: '/sʌn/', cup: '/kʌp/', bus: '/bʌs/',
}
const sentences: Record<string, [string, string]> = {
  cat: ['The cat is on the mat.', '貓在墊子上。'], bat: ['The bat can fly.', '蝙蝠會飛。'], map: ['I have a map.', '我有一張地圖。'],
  bed: ['The bed is soft.', '這張床很柔軟。'], pen: ['This is my pen.', '這是我的筆。'], pig: ['The pig is pink.', '這隻豬是粉紅色的。'],
  sit: ['Please sit here.', '請坐在這裡。'], dog: ['The dog can run.', '這隻狗會跑。'], box: ['Open the box.', '打開盒子。'],
  sun: ['The sun is warm.', '陽光很溫暖。'], cup: ['The cup is full.', '杯子是滿的。'], bus: ['We ride the bus.', '我們搭公車。'],
}

export const cvcWords: CvcWord[] = seeds.map(([word, first, vowel, last, meaning, glyph], index) => ({
  id: `cvc-${word}`,
  word,
  letters: [first, vowel, last],
  meaningZhTw: meaning,
  imageAsset: {
    assetId: `phonics-cvc-${word}-visual`,
    alt: `${word}：${meaning}的拼讀學習圖`,
    visualType: word === 'sit' ? 'action' : 'object',
    glyph,
    palette: palette[index % palette.length],
  },
  sentenceEn: sentences[word][0],
  sentenceZhTw: sentences[word][1],
  pronunciation: { locale: 'en-US', kk: pronunciations[word], syllables: [word], notesZhTw: '以常見美式 KK 音標標示。' },
}))

export const cvcById = new Map(cvcWords.map((word) => [word.id, word]))
