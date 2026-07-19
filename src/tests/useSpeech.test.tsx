import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { useSpeech } from '../hooks/useSpeech'
import { resetSpeechServiceForTests } from '../lib/speech'

function SpeechHarness() {
  useSpeech('en-US')
  return null
}

describe('useSpeech', () => {
  const addEventListener = vi.fn()
  const removeEventListener = vi.fn()

  beforeEach(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class {} })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { paused: false, getVoices: vi.fn(() => []), speak: vi.fn(), cancel: vi.fn(), resume: vi.fn(), addEventListener, removeEventListener },
    })
    resetSpeechServiceForTests()
    vi.clearAllMocks()
  })

  afterEach(() => resetSpeechServiceForTests())

  it('component unmount 時移除 voiceschanged listener', () => {
    const view = render(<SpeechHarness />)
    expect(addEventListener).toHaveBeenCalledWith('voiceschanged', expect.any(Function))
    view.unmount()
    expect(removeEventListener).toHaveBeenCalledWith('voiceschanged', expect.any(Function))
  })
})
