import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WordCard } from '../../components/WordCard'
import { QuizQuestionView } from '../../components/QuizQuestionView'
import { vocabulary } from '../../data/vocabulary'
import { resetSpeechServiceForTests } from '../../lib/speech'

vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({ settings: { speechEnabled: true, speechLocale: 'en-US', speechRate: 0.75, learningSupportMode: 'english-first' } }),
}))

class MockUtterance {
  lang = ''
  rate = 1
  pitch = 1
  volume = 1
  voice: SpeechSynthesisVoice | null = null
  onstart: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  constructor(public text: string) {}
}

describe('共用發音內容', () => {
  const speak = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { paused: false, speaking: false, pending: false, cancel: vi.fn(), resume: vi.fn(), speak, getVoices: () => [], addEventListener: vi.fn(), removeEventListener: vi.fn() },
    })
    resetSpeechServiceForTests()
  })

  it('點擊單字發音會傳入正確文字', async () => {
    const item = vocabulary[0]
    render(<WordCard item={item} />)
    await userEvent.click(screen.getByRole('button', { name: `播放單字發音：${item.word}` }))
    expect((speak.mock.calls[0][0] as MockUtterance).text).toBe(item.word)
  })

  it('點擊例句發音會傳入完整例句', async () => {
    const item = vocabulary[0]
    render(<QuizQuestionView question={{ id: 'sentence', type: 'sentence-fill', vocabularyId: item.id, prompt: '聽完整例句', optionIds: vocabulary.slice(0, 4).map((word) => word.id) }} onAnswer={() => undefined} />)
    await userEvent.click(screen.getByRole('button', { name: new RegExp(item.exampleEn) }))
    expect((speak.mock.calls[0][0] as MockUtterance).text).toBe(item.exampleEn)
  })
})
