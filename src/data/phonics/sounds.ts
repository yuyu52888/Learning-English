import type { PhonicsSound } from '../../types'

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

export const consonantSounds: PhonicsSound[] = Object.entries(consonantExamples).map(([letter, examples], index) => ({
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

export const phonicsSounds = [...shortVowels, ...consonantSounds]
export const phonicsSoundById = new Map(phonicsSounds.map((sound) => [sound.id, sound]))
export const shortVowelSounds = shortVowels
