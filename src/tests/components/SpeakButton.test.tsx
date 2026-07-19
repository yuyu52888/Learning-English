import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SpeakButton } from '../../components/SpeakButton'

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

describe('SpeakButton', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { paused: false, cancel: vi.fn(), resume: vi.fn(), speak: vi.fn(), getVoices: () => [], addEventListener: vi.fn(), removeEventListener: vi.fn() } })
  })

  it('點擊後呼叫瀏覽器語音服務', async () => {
    render(<SpeakButton text="apple" />)
    await userEvent.click(screen.getByRole('button', { name: /播放英文發音：apple/ }))
    expect(window.speechSynthesis.cancel).toHaveBeenCalled()
    expect(window.speechSynthesis.speak).toHaveBeenCalled()
  })

  it('無 TTS 支援時顯示替代提示', async () => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: undefined })
    render(<SpeakButton text="apple" />)
    await userEvent.click(screen.getByRole('button', { name: /apple/ }))
    expect(screen.getByRole('status')).toHaveTextContent('無法播放語音')
  })
})
