import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DialoguePlaybackControls } from '../../components/DialoguePlaybackControls'
import { QuizQuestionView } from '../../components/QuizQuestionView'
import { SpeakButton } from '../../components/SpeakButton'
import { WordCard } from '../../components/WordCard'
import { vocabulary } from '../../data/vocabulary'
import { resetSpeechServiceForTests } from '../../lib/speech'

const quest = vi.hoisted(() => ({
  settings: {
    id: 'global', schemaVersion: 3, speechLocale: 'en-US' as const, speechRate: 0.7 as 0.3 | 0.4 | 0.5 | 0.7 | 0.9 | 1,
    speechEnabled: true, learningSupportMode: 'english-first' as const, largerText: false, reducedMotion: false,
    restReminder: true, challengeTimer: false, onboardingComplete: true,
  },
  updateSettings: vi.fn(),
}))

vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({ settings: quest.settings, updateSettings: quest.updateSettings, progress: [] }),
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

describe('所有語音來源共用保存的語速', () => {
  const speak = vi.fn((utterance: MockUtterance) => { utterance.onstart?.(); utterance.onend?.() })

  beforeEach(() => {
    quest.settings.speechRate = 0.7
    quest.updateSettings.mockImplementation((settings) => { quest.settings = settings; return Promise.resolve() })
    vi.clearAllMocks()
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false, speaking: false, pending: false, cancel: vi.fn(), pause: vi.fn(), resume: vi.fn(), speak,
        getVoices: () => [], addEventListener: vi.fn(), removeEventListener: vi.fn(),
      },
    })
    resetSpeechServiceForTests()
  })

  it('單字與例句都使用目前的 0.7 速度', async () => {
    const item = vocabulary[0]
    render(<WordCard item={item}/>)
    await userEvent.click(screen.getByRole('button', { name: `播放單字發音：${item.word}` }))
    await userEvent.click(screen.getByRole('button', { name: `播放例句：${item.examples[0].audioText}` }))
    expect((speak.mock.calls[0][0] as MockUtterance).rate).toBe(0.7)
    expect((speak.mock.calls[1][0] as MockUtterance).rate).toBe(0.7)
  })

  it('對話單句、選項、答案與設定測試都走相同服務與速度', async () => {
    const cases = [
      ['dialogue', 'Can I help you?'], ['dialogueChoice', 'Yes, please.'],
      ['answerFeedback', 'That is correct.'], ['settingsTest', 'Hello! Welcome to English Quest.'],
    ] as const
    const view = render(<>{cases.map(([sourceType, text]) => <SpeakButton key={sourceType} text={text} label={sourceType} sourceType={sourceType}/>)}</>)
    for (const [sourceType, text] of cases) await userEvent.click(screen.getByRole('button', { name: `${sourceType}：${text}` }))
    expect(speak.mock.calls.map((call) => (call[0] as MockUtterance).rate)).toEqual([0.7, 0.7, 0.7, 0.7])
    view.unmount()
  })

  it('整段對話依順序播放，使用目前速度並提供播放控制', async () => {
    render(<DialoguePlaybackControls lines={['Good morning!', 'How are you?', 'I am happy.']}/>)
    await userEvent.click(screen.getByRole('button', { name: /整段播放/ }))
    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.text).toBe('Good morning. ... How are you. ... I am happy.')
    expect(utterance.rate).toBe(0.7)
    expect(screen.getByRole('button', { name: '暫停' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '停止' })).toBeInTheDocument()
  })

  it('聽力題改為 0.5 後，下一次重播立即使用新速度並記錄次數', async () => {
    const target = vocabulary[0]
    const onAnswer = vi.fn()
    const question = { id: 'listen-rate', type: 'listen-image' as const, vocabularyId: target.id, prompt: 'Listen and choose.', optionIds: vocabulary.slice(0, 4).map((item) => item.id), audioText: target.word, skillArea: 'listening' as const }
    const view = render(<QuizQuestionView question={question} onAnswer={onAnswer}/>)
    await userEvent.click(screen.getByRole('button', { name: /0\.5×.*慢速/ }))
    view.rerender(<QuizQuestionView question={question} onAnswer={onAnswer}/>)
    await userEvent.click(screen.getByRole('button', { name: /重播聽力題/ }))
    expect((speak.mock.calls.at(-1)?.[0] as MockUtterance).rate).toBe(0.5)
    await userEvent.click(screen.getByRole('button', { name: target.word }))
    expect(onAnswer).toHaveBeenCalledWith(true, expect.objectContaining({ speechRate: 0.5, playCount: 1, replayCount: 0, changedRateDuringQuestion: true }))
  })
})
