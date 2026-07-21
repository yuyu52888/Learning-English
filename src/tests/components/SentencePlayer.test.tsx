import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { SentencePlayer, tokenizeEnglishSentence } from '../../components/SentencePlayer'
import { resetSpeechServiceForTests } from '../../lib/speech'

const quest = vi.hoisted(() => ({ settings: { speechEnabled: true, speechLocale: 'en-US', speechRate: 0.3, speechVolume: 1 } }))
vi.mock('../../app/QuestContext', () => ({ useQuest: () => ({ settings: quest.settings }) }))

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

describe('SentencePlayer', () => {
  const utterances: MockUtterance[] = []
  const cancel = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    utterances.length = 0
    cancel.mockClear()
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { paused: false, speaking: false, pending: false, cancel, pause: vi.fn(), resume: vi.fn(), getVoices: () => [], addEventListener: vi.fn(), removeEventListener: vi.fn(), speak: (utterance: MockUtterance) => { utterances.push(utterance); utterance.onstart?.() } } })
    resetSpeechServiceForTests()
  })
  afterEach(() => { resetSpeechServiceForTests() })

  it('保留撇號單字並略過標點', () => {
    expect(tokenizeEnglishSentence("I don't stop.")).toEqual(['I', "don't", 'stop', '.'])
  })

  it('點擊中間單字會取消舊 session，並以 0.3 倍速從該字繼續播放', () => {
    render(<SentencePlayer sentence="One two three."/>)
    fireEvent.click(screen.getByRole('button', { name: '逐字播放：One two three.' }))
    const old = utterances[0]
    fireEvent.click(screen.getByRole('button', { name: '從 two 開始播放' }))
    expect(cancel).toHaveBeenCalled()
    expect(utterances.at(-1)).toMatchObject({ text: 'two', rate: 0.3 })
    act(() => { old.onend?.() })
    expect(utterances).toHaveLength(2)
  })

  it('停止與卸載後，舊 callback 不會再推進', () => {
    const view = render(<SentencePlayer sentence="One two."/>)
    fireEvent.click(screen.getByRole('button', { name: '從 One 開始播放' }))
    const old = utterances[0]
    fireEvent.click(screen.getByRole('button', { name: '停止' }))
    act(() => { old.onend?.() })
    expect(utterances).toHaveLength(1)
    view.unmount()
    expect(cancel).toHaveBeenCalled()
  })

  it('鍵盤 Enter 與快速點擊只保留最後一個 session', () => {
    render(<SentencePlayer sentence="One two three."/>)
    const one = screen.getByRole('button', { name: '從 One 開始播放' })
    one.focus()
    fireEvent.keyDown(one, { key: 'Enter' }); fireEvent.click(one)
    const old = utterances[0]
    fireEvent.click(screen.getByRole('button', { name: '從 three 開始播放' }))
    act(() => { old.onend?.() })
    expect(utterances.at(-1)?.text).toBe('three')
    expect(utterances).toHaveLength(2)
  })
})