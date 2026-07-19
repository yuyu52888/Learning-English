import { describe, expect, it } from 'vitest'
import { dialogueScenarios } from '../data/scenarios'
import { vocabulary, validateVocabulary } from '../data/vocabulary'

const simplifiedOrMainlandTerms = [
  '学习', '颜色', '公交车', '自行车', '出租车', '视频', '软件', '鼠标', '卫生间', '土豆', '西红柿', '面包',
]

function allChineseText(): string[] {
  return [
    ...vocabulary.flatMap((item) => [item.zhTW, item.primaryMeaningZhTw, item.contextMeaningZhTw, ...item.alternativeMeaningsZhTw, ...item.examples.map((example) => example.zhTW)]),
    ...dialogueScenarios.flatMap((scenario) => scenario.dialogueSteps.flatMap((step) => [
      step.textZhTw,
      step.optionalHintZhTw ?? '',
      ...step.choices.flatMap((choice) => [choice.textZhTw, choice.feedbackZhTw]),
    ])),
  ]
}

function word(value: string) {
  const item = vocabulary.find((candidate) => candidate.word === value)
  if (!item) throw new Error(`測試詞彙不存在：${value}`)
  return item
}

describe('繁體中文與圖片語意資料', () => {
  it('480 個單字與 2,880 個生活例句都有臺灣繁體中文', () => {
    expect(vocabulary).toHaveLength(480)
    expect(vocabulary.flatMap((item) => item.examples)).toHaveLength(2880)
    expect(vocabulary.every((item) => item.contextMeaningZhTw.trim() && item.examples.every((example) => example.zhTW.trim()))).toBe(true)
    for (const text of allChineseText()) {
      for (const forbidden of simplifiedOrMainlandTerms) expect(text).not.toContain(forbidden)
    }
  })

  it('39 句情境與 117 個回答選項都有英中、語音與雙語回饋', () => {
    const steps = dialogueScenarios.flatMap((scenario) => scenario.dialogueSteps)
    const choices = steps.flatMap((step) => step.choices)
    expect(steps).toHaveLength(39)
    expect(choices).toHaveLength(117)
    expect(steps.every((step) => step.textEn.trim() && step.textZhTw.trim() && step.audioText.trim() && step.speakerId && step.emotion)).toBe(true)
    expect(choices.every((choice) => choice.textEn.trim() && choice.textZhTw.trim() && choice.feedbackEn.trim() && choice.feedbackZhTw.trim())).toBe(true)
  })

  it('多義詞分開保存主要、其他與目前情境意思', () => {
    const board = word('board')
    expect(board.partOfSpeech).toBe('noun')
    expect(board.primaryMeaningZhTw).toBe('黑板')
    expect(board.alternativeMeaningsZhTw).toContain('白板')
    expect(board.contextMeaningZhTw).toBe('黑板')
  })

  it('每筆圖像都有唯一 asset、alt、visualType，且 object 與 place 不共用圖像', () => {
    expect(validateVocabulary()).toEqual([])
    expect(new Set(vocabulary.map((item) => item.visual.assetId)).size).toBe(vocabulary.length)
    expect(new Set(vocabulary.map((item) => item.visual.alt)).size).toBe(vocabulary.length)
    expect(vocabulary.every((item) => item.visual.alt.includes(item.word) && item.visual.alt.includes(item.contextMeaningZhTw) && item.visual.visualType)).toBe(true)
    const objectValues = new Set(vocabulary.filter((item) => item.visual.visualType === 'object').map((item) => item.visual.value))
    const shared = vocabulary.filter((item) => item.visual.visualType === 'place' && objectValues.has(item.visual.value))
    expect(shared.map((item) => item.word)).toEqual([])
  })

  it.each([
    ['bed', 'bedroom'], ['table', 'dining room'], ['school', 'classroom'], ['kitchen', 'stove'],
    ['park', 'playground'], ['book', 'library'], ['bus', 'bus stop'], ['doctor', 'hospital'],
    ['teacher', 'classroom'], ['tree', 'forest'], ['chair', 'living room'],
  ])('%s 與 %s 使用不同圖片與構圖', (leftWord, rightWord) => {
    const left = word(leftWord)
    const right = word(rightWord)
    expect(left.visual.assetId).not.toBe(right.visual.assetId)
    expect(left.visual.value).not.toBe(right.visual.value)
    expect(left.visual.composition).not.toBe(right.visual.composition)
  })
})
