import type { PhonicsSound } from '../../types'

const shortKk = {
  'short-a': { kkSymbol: '/æ/', kkExample: 'cat', kkDescriptionZhTw: '嘴巴張開，像 cat 的短 a。', soundCategory: 'short-vowel' as const },
  'short-e': { kkSymbol: '/ɛ/', kkExample: 'bed', kkDescriptionZhTw: '嘴角放鬆，像 bed 的短 e。', soundCategory: 'short-vowel' as const },
  'short-i': { kkSymbol: '/ɪ/', kkExample: 'pig', kkDescriptionZhTw: '短而輕，像 pig 的短 i。', soundCategory: 'short-vowel' as const },
  'short-o': { kkSymbol: '/ɑ/', kkExample: 'dog', kkDescriptionZhTw: '嘴巴圓開，像 dog 的短 o。', soundCategory: 'short-vowel' as const },
  'short-u': { kkSymbol: '/ʌ/', kkExample: 'sun', kkDescriptionZhTw: '短促放鬆，像 sun 的短 u。', soundCategory: 'short-vowel' as const },
}
const consonantKk: Record<string, { kkSymbol: string; kkExample: string; kkDescriptionZhTw: string; soundCategory: 'consonant' }> = {
  b: { kkSymbol: '/b/', kkExample: 'ball', kkDescriptionZhTw: '雙唇先閉合再放開。', soundCategory: 'consonant' }, c: { kkSymbol: '/k/', kkExample: 'cat', kkDescriptionZhTw: '這裡的 C 發 /k/。', soundCategory: 'consonant' }, d: { kkSymbol: '/d/', kkExample: 'dog', kkDescriptionZhTw: '舌尖碰上齒齦。', soundCategory: 'consonant' }, f: { kkSymbol: '/f/', kkExample: 'fish', kkDescriptionZhTw: '上排牙輕碰下唇。', soundCategory: 'consonant' }, g: { kkSymbol: '/g/', kkExample: 'goat', kkDescriptionZhTw: '這裡的 G 發硬音 /g/。', soundCategory: 'consonant' }, h: { kkSymbol: '/h/', kkExample: 'hat', kkDescriptionZhTw: '輕吐氣。', soundCategory: 'consonant' }, j: { kkSymbol: '/dʒ/', kkExample: 'jam', kkDescriptionZhTw: '像中文「吉」開頭。', soundCategory: 'consonant' }, k: { kkSymbol: '/k/', kkExample: 'kite', kkDescriptionZhTw: '舌後方發出的 /k/。', soundCategory: 'consonant' }, l: { kkSymbol: '/l/', kkExample: 'lion', kkDescriptionZhTw: '舌尖碰上齒齦。', soundCategory: 'consonant' }, m: { kkSymbol: '/m/', kkExample: 'moon', kkDescriptionZhTw: '閉嘴，用鼻音。', soundCategory: 'consonant' }, n: { kkSymbol: '/n/', kkExample: 'nest', kkDescriptionZhTw: '舌尖碰上齒齦，用鼻音。', soundCategory: 'consonant' }, p: { kkSymbol: '/p/', kkExample: 'pig', kkDescriptionZhTw: '雙唇爆破音。', soundCategory: 'consonant' }, q: { kkSymbol: '/kw/', kkExample: 'queen', kkDescriptionZhTw: 'Q 通常和 U 一起發 /kw/。', soundCategory: 'consonant' }, r: { kkSymbol: '/r/', kkExample: 'rabbit', kkDescriptionZhTw: '舌頭不碰上顎，嘴唇微圓。', soundCategory: 'consonant' }, s: { kkSymbol: '/s/', kkExample: 'sun', kkDescriptionZhTw: '持續送氣的嘶聲。', soundCategory: 'consonant' }, t: { kkSymbol: '/t/', kkExample: 'turtle', kkDescriptionZhTw: '舌尖碰上齒齦再放開。', soundCategory: 'consonant' }, v: { kkSymbol: '/v/', kkExample: 'van', kkDescriptionZhTw: '上排牙碰下唇並發聲。', soundCategory: 'consonant' }, w: { kkSymbol: '/w/', kkExample: 'watch', kkDescriptionZhTw: '嘴唇先圓再快速放開。', soundCategory: 'consonant' }, x: { kkSymbol: '/ks/', kkExample: 'box', kkDescriptionZhTw: 'X 常在字尾發 /ks/。', soundCategory: 'consonant' }, y: { kkSymbol: '/j/', kkExample: 'yellow', kkDescriptionZhTw: '像 yes 的開頭。', soundCategory: 'consonant' }, z: { kkSymbol: '/z/', kkExample: 'zebra', kkDescriptionZhTw: '持續發聲的 /z/。', soundCategory: 'consonant' },
}
const shortVowels: PhonicsSound[] = [
  { id: 'short-a', titleEn: 'Short A', titleZhTw: '短母音 a', category: 'short-vowel', letterIds: ['a'], explanationZhTw: '短母音 a 常出現在簡短單字中。先從 apple、ant、cat 聽出共同的母音聲音。', audioText: 'The short A sound, as in apple, ant, and cat.', exampleWordIds: ['apple', 'ant', 'cat'], mouthTipZhTw: '嘴巴自然張開，短短地發聲，不要念成字母名稱 A。', difficulty: 1 },
  { id: 'short-e', titleEn: 'Short E', titleZhTw: '短母音 e', category: 'short-vowel', letterIds: ['e'], explanationZhTw: '短母音 e 可在 egg、bed、pen 中聽到。', audioText: 'The short E sound, as in egg, bed, and pen.', exampleWordIds: ['egg', 'bed', 'pen'], mouthTipZhTw: '嘴角微微向兩邊，聲音短而清楚。', difficulty: 1 },
  { id: 'short-i', titleEn: 'Short I', titleZhTw: '短母音 i', category: 'short-vowel', letterIds: ['i'], explanationZhTw: '短母音 i 可在 igloo、fish、pig 中聽到。', audioText: 'The short I sound, as in igloo, fish, and pig.', exampleWordIds: ['igloo', 'fish', 'pig'], mouthTipZhTw: '嘴巴放鬆，聲音要短，不要念成字母名稱 I。', difficulty: 1 },
  { id: 'short-o', titleEn: 'Short O', titleZhTw: '短母音 o', category: 'short-vowel', letterIds: ['o'], explanationZhTw: '短母音 o 可在 octopus、dog、box 中聽到。', audioText: 'The short O sound, as in octopus, dog, and box.', exampleWordIds: ['octopus', 'dog', 'box'], mouthTipZhTw: '嘴巴自然張開，仔細比較三個單字中間的聲音。', difficulty: 1 },
  { id: 'short-u', titleEn: 'Short U', titleZhTw: '短母音 u', category: 'short-vowel', letterIds: ['u'], explanationZhTw: '短母音 u 可在 umbrella、sun、cup 中聽到。', audioText: 'The short U sound, as in umbrella, sun, and cup.', exampleWordIds: ['umbrella', 'sun', 'cup'], mouthTipZhTw: '嘴巴放鬆，短短發聲，不要念成字母名稱 U。', difficulty: 1 },
]

const consonantExamples: Record<string, [string, string]> = {
  b: ['ball', 'bear'], c: ['cat', 'cup'], d: ['dog', 'duck'], f: ['fish', 'frog'], g: ['goat', 'gift'],
  h: ['hat', 'house'], j: ['jam', 'juice'], k: ['kite', 'key'], l: ['lion', 'lamp'], m: ['moon', 'milk'],
  n: ['nest', 'nose'], p: ['pig', 'pen'], q: ['queen', 'quilt'], r: ['rabbit', 'rain'], s: ['sun', 'sock'],
  t: ['turtle', 'table'], v: ['van', 'violin'], w: ['watch', 'window'], x: ['box', 'fox'], y: ['yo-yo', 'yellow'], z: ['zebra', 'zoo'],
}

const consonantTips: Record<string, string> = {
  b: '雙唇合起再放開。', c: '先學 cat、cup 的常見硬音；C 也有其他聲音。', d: '舌尖輕碰上方再放開。',
  f: '上排牙齒輕碰下唇送氣。', g: '先學 goat、gift 的常見硬音；G 也有其他聲音。', h: '輕輕吐氣。',
  j: '短而有力地發聲。', k: '從口腔後方送出短聲。', l: '舌尖輕碰上排牙齒後方。',
  m: '雙唇合起，讓聲音從鼻腔出來。', n: '舌尖靠近上方，讓聲音從鼻腔出來。', p: '雙唇放開時輕輕送氣。',
  q: 'Q 常和 U 一起出現，先聽 qu 單字。', r: '舌頭不碰上顎。', s: '讓氣流從牙齒間通過。',
  t: '舌尖輕碰上方後快速放開。', v: '上排牙齒碰下唇並讓喉嚨震動。', w: '嘴唇先圓再放開。',
  x: 'X 常在字中或字尾；先從 box、fox 聽共同聲音。', y: '先學 yo-yo、yellow 開頭的子音聲；Y 也可能像母音。', z: '讓氣流通過並讓喉嚨震動。',
}

export const consonantSounds: PhonicsSound[] = Object.entries(consonantExamples).map(([letter, examples], index) => ({ ...consonantKk[letter],
  id: `sound-${letter}`,
  titleEn: `${letter.toUpperCase()} sound`,
  titleZhTw: `${letter.toUpperCase()} 的常見子音`,
  category: 'consonant',
  letterIds: [letter],
  explanationZhTw: `比較 ${examples[0]} 和 ${examples[1]} 的共同聲音。字母名稱不是這個單字聲音。`,
  audioText: `Listen to the ${letter.toUpperCase()} sound, as in ${examples[0]} and ${examples[1]}.`,
  exampleWordIds: examples,
  mouthTipZhTw: consonantTips[letter],
  difficulty: (['q', 'x', 'y'].includes(letter) ? 2 : index > 15 ? 2 : 1) as 1 | 2,
}))

export const phonicsSounds = [...shortVowels.map((sound) => ({ ...sound, ...shortKk[sound.id as keyof typeof shortKk] })), ...consonantSounds]
export const phonicsSoundById = new Map(phonicsSounds.map((sound) => [sound.id, sound]))
export const shortVowelSounds = shortVowels
