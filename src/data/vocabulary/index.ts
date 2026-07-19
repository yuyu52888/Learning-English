import type { GradeBand, PartOfSpeech, VisualType, VocabularyItem, VocabularyVisual } from '../../types'
import { themes } from '../themes'
import { buildVocabularyExamples } from './examples'
import { vocabularySeedsA, type VocabularySeed } from './seeds-a'
import { vocabularySeedsB } from './seeds-b'

const allSeeds = [...vocabularySeedsA, ...vocabularySeedsB]
const themeById = new Map(themes.map((theme) => [theme.id, theme]))

function slugify(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function bandFor(themeIndex: number, itemIndex: number): GradeBand {
  const aCount = themeIndex < 16 ? 7 : 6
  const bCount = themeIndex < 12 ? 8 : 7
  if (itemIndex < aCount) return 'A'
  if (itemIndex < aCount + bCount) return 'B'
  return 'C'
}

function meaningsFor(zhTW: string): { primary: string; alternatives: string[] } {
  const meanings = zhTW.split(/[／、]/).map((meaning) => meaning.trim()).filter(Boolean)
  return { primary: meanings[0] ?? zhTW, alternatives: meanings.slice(1) }
}

const typeByTheme: Record<string, VisualType> = {
  colors: 'concept', shapes: 'concept', 'numbers-time': 'concept', 'family-people': 'person', body: 'object', feelings: 'emotion',
  classroom: 'object', 'school-things': 'object', 'rooms-home': 'place', 'furniture-appliances': 'object', food: 'object', drinks: 'object',
  clothes: 'object', 'daily-routines': 'action', animals: 'object', 'plants-nature': 'object', 'weather-seasons': 'concept',
  transportation: 'object', 'places-town': 'place', 'sports-hobbies': 'action', jobs: 'person', 'common-verbs': 'action',
  'adjectives-opposites': 'concept', 'positions-phrases': 'concept',
}

const defaultComposition: Record<VisualType, string> = {
  object: '單一主體置中，背景保持簡潔', place: '完整空間，包含可辨識的環境元素', person: '人物與職業特徵清楚',
  action: '人物正在完成指定動作', emotion: '以清楚臉部表情呈現感受', group: '以多個相關物件呈現集合概念',
  concept: '使用清楚符號與對比呈現概念', scene: '以生活場景和角色互動呈現',
}

const visualOverrides: Record<string, { value: string; visualType: VisualType; composition: string }> = {
  bed: { value: '🛏️', visualType: 'object', composition: '只有一張置中的床，不呈現完整房間' },
  bedroom: { value: '🛏️🪟🗄️', visualType: 'place', composition: '完整臥室，包含床、窗戶與衣櫃' },
  table: { value: '🟫', visualType: 'object', composition: '只有一張置中的桌子，沒有用餐背景' },
  'dining room': { value: '🍽️🪑🪟', visualType: 'place', composition: '完整飯廳，包含餐桌、餐椅與窗戶' },
  school: { value: '🏫🚸', visualType: 'place', composition: '校舍、校門與學生通行區' },
  classroom: { value: '📋🪑🧑‍🏫', visualType: 'place', composition: '教室內部，包含黑板、課桌椅與老師' },
  kitchen: { value: '🧊🔥🗄️', visualType: 'place', composition: '完整廚房，包含冰箱、爐具與櫥櫃' },
  stove: { value: '🔥', visualType: 'object', composition: '單一爐具置中，不呈現整間廚房' },
  bathroom: { value: '🛁🚿🚽', visualType: 'place', composition: '完整浴室，包含浴缸、淋浴與馬桶' },
  park: { value: '🌳🛝🪑', visualType: 'place', composition: '公園場景，包含草地、樹、長椅與遊樂設施' },
  playground: { value: '🛝⚽🏃', visualType: 'place', composition: '學校操場，包含遊具、球與活動中的學生' },
  supermarket: { value: '🏬🛒🥫', visualType: 'place', composition: '超級市場內部，包含貨架、商品與購物車' },
  book: { value: '📘', visualType: 'object', composition: '一本闔上的書置中，背景簡單' },
  library: { value: '📚🏛️🪑', visualType: 'place', composition: '圖書館空間，包含多排書架與閱讀座位' },
  bus: { value: '🚌', visualType: 'object', composition: '一輛公車置中，背景簡單' },
  'bus stop': { value: '🚏🚌', visualType: 'place', composition: '路旁公車站牌與停靠區' },
  doctor: { value: '🧑‍⚕️🩺', visualType: 'person', composition: '配戴聽診器的醫師人物' },
  hospital: { value: '🏥🚑', visualType: 'place', composition: '醫院建築與救護車入口' },
  teacher: { value: '🧑‍🏫✏️', visualType: 'person', composition: '拿著教材的老師人物，不呈現完整教室' },
  tree: { value: '🌳', visualType: 'object', composition: '單獨一棵完整的樹，背景簡單' },
  forest: { value: '🌲🌳🌲', visualType: 'place', composition: '由多棵樹與林間背景組成的森林' },
  chair: { value: '🪑', visualType: 'object', composition: '單獨一張椅子置中' },
  'living room': { value: '🛋️📺🪟', visualType: 'place', composition: '完整客廳，包含沙發、電視與窗戶' },
  garage: { value: '🏠🚗🔧', visualType: 'place', composition: '完整車庫，包含車輛、屋頂與維修工具' },
  floor: { value: '▦', visualType: 'object', composition: '單一地板表面紋理，不呈現完整房間' },
  yard: { value: '🏡🌿', visualType: 'place', composition: '房屋外的院子，包含草地與植栽' },
  'front door': { value: '🚪➡️', visualType: 'object', composition: '有向外入口標記的前門' },
  'back door': { value: '🚪⬅️', visualType: 'object', composition: '有後方出口標記的後門' },
  restaurant: { value: '🧑‍🍳🍽️🪑', visualType: 'place', composition: '餐廳用餐環境，包含店員、餐桌、菜單與座位' },
  'fire station': { value: '🏢🚒🔥', visualType: 'place', composition: '消防隊建築、消防車與出勤入口' },
  'train station': { value: '🏢🚆🛤️', visualType: 'place', composition: '火車站建築、列車與月臺軌道' },
}

function inferVisualType(word: string, themeId: string, partOfSpeech: PartOfSpeech): VisualType {
  if (visualOverrides[word]) return visualOverrides[word].visualType
  if (partOfSpeech === 'verb' || partOfSpeech === 'phrase') return 'action'
  return typeByTheme[themeId] ?? 'concept'
}

function buildVisual(id: string, word: string, meaning: string, seedVisual: string, themeId: string, partOfSpeech: PartOfSpeech): VocabularyVisual {
  const visualType = inferVisualType(word, themeId, partOfSpeech)
  const override = visualOverrides[word]
  const composition = override?.composition ?? defaultComposition[visualType]
  const themeName = themeById.get(themeId)?.titleZhTW ?? themeId
  return {
    kind: 'emoji',
    value: override?.value ?? seedVisual,
    alt: `${word}（${meaning}）的${visualType}圖像；${composition}，用於${themeName}主題`,
    assetId: `visual-${id}`,
    visualType,
    composition,
    fallback: '🖼️',
  }
}

function toVocabularyItem(seed: VocabularySeed, themeId: string, themeIndex: number, itemIndex: number): VocabularyItem {
  const [word, zhTW, visual, partOfSpeech = 'noun'] = seed
  const id = `${themeId}-${String(itemIndex + 1).padStart(2, '0')}-${slugify(word)}`
  const gradeBand = bandFor(themeIndex, itemIndex)
  const meanings = meaningsFor(zhTW)
  const contextMeaningZhTw = meanings.primary
  const examples = buildVocabularyExamples({ id, word, zhTW: contextMeaningZhTw, gradeBand, themeId, partOfSpeech })
  return {
    id, word, zhTW, primaryMeaningZhTw: meanings.primary, alternativeMeaningsZhTw: meanings.alternatives, contextMeaningZhTw,
    gradeBand, themeId, partOfSpeech, commonShortForm: word === 'television' ? 'TV' : undefined,
    visual: buildVisual(id, word, contextMeaningZhTw, visual, themeId, partOfSpeech),
    exampleEn: examples[0].text, exampleZhTW: examples[0].zhTW, examples, tags: [themeId, gradeBand],
  }
}

export const vocabulary: VocabularyItem[] = allSeeds.flatMap((group, themeIndex) =>
  group.items.map((seed, itemIndex) => toVocabularyItem(seed, group.themeId, themeIndex, itemIndex)),
)

export const vocabularyById = new Map(vocabulary.map((item) => [item.id, item]))

export function vocabularyForTheme(themeId: string): VocabularyItem[] {
  return vocabulary.filter((item) => item.themeId === themeId)
}

export function vocabularyForGrade(grade: number): VocabularyItem[] {
  const band: GradeBand = grade <= 2 ? 'A' : grade <= 4 ? 'B' : 'C'
  return vocabulary.filter((item) => item.gradeBand === band)
}

function countWords(text: string): number {
  return text.replace(/[?.!,“”"]/g, '').trim().split(/\s+/).length
}

export function validateVocabulary(items: VocabularyItem[] = vocabulary): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  const assetIds = new Set<string>()
  const altTexts = new Set<string>()
  const exampleIds = new Set<string>()
  const themeIds = new Set(themes.map((theme) => theme.id))
  if (items.length !== 480) errors.push(`詞彙數量應為 480，目前為 ${items.length}`)
  for (const item of items) {
    if (ids.has(item.id)) errors.push(`重複 ID：${item.id}`)
    ids.add(item.id)
    if (!item.word.trim()) errors.push(`${item.id} 缺少英文`)
    if (!item.primaryMeaningZhTw.trim() || !item.contextMeaningZhTw.trim()) errors.push(`${item.id} 缺少繁中意思`)
    if (!themeIds.has(item.themeId)) errors.push(`${item.id} 使用未知主題`)
    if (!['A', 'B', 'C'].includes(item.gradeBand)) errors.push(`${item.id} 使用無效等級`)
    if (!item.visual.alt.trim() || !item.visual.value.trim() || !item.visual.visualType) errors.push(`${item.id} 缺少視覺提示`)
    if (assetIds.has(item.visual.assetId)) errors.push(`重複圖片 asset ID：${item.visual.assetId}`)
    assetIds.add(item.visual.assetId)
    if (altTexts.has(item.visual.alt)) errors.push(`重複圖片描述：${item.visual.alt}`)
    altTexts.add(item.visual.alt)
    const minimum = item.gradeBand === 'A' ? 8 : 5
    if (item.examples.length < minimum) errors.push(`${item.id} 例句少於 ${minimum} 句`)
    const texts = new Set<string>()
    for (const example of item.examples) {
      if (exampleIds.has(example.id)) errors.push(`重複例句 ID：${example.id}`)
      exampleIds.add(example.id)
      const normalized = example.text.trim().toLowerCase()
      if (!normalized) errors.push(`${example.id} 是空白例句`)
      if (!example.zhTW.trim()) errors.push(`${example.id} 缺少繁中翻譯`)
      if (texts.has(normalized)) errors.push(`${item.id} 有完全重複例句`)
      texts.add(normalized)
      if (!normalized.includes(item.word.toLowerCase())) errors.push(`${example.id} 未包含目標字`)
      if (!example.context.trim()) errors.push(`${example.id} 缺少生活情境`)
      const length = countWords(example.text)
      if (length < 3 || length > 12) errors.push(`${example.id} 長度為 ${length}，應為 3 到 12 字`)
      if (example.difficulty === 1 && length > 6) errors.push(`${example.id} Level 1 過長`)
      if (example.difficulty === 2 && (length < 5 || length > 9)) errors.push(`${example.id} Level 2 長度不符`)
      if (example.difficulty === 3 && (length < 7 || length > 12)) errors.push(`${example.id} Level 3 長度不符`)
      if (!example.audioText.trim()) errors.push(`${example.id} 缺少語音文字`)
    }
  }
  return errors
}
