import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createVoiceKey,
  getEnglishVoices,
  playEnglish,
  rankEnglishVoices,
  resetSpeechServiceForTests,
  selectEnglishVoice,
  speakEnglish,
  subscribeToVoices,
} from '../lib/speech'

class MockUtterance {
  lang = ''
  rate = 1
  pitch = 1
  volume = 1
  voice: SpeechSynthesisVoice | null = null
  onstart: ((event: SpeechSynthesisEvent) => void) | null = null
  onend: ((event: SpeechSynthesisEvent) => void) | null = null
  onerror: ((event: SpeechSynthesisErrorEvent) => void) | null = null

  constructor(public text: string) {}
}

function voice(name: string, lang: string, options: { isDefault?: boolean; localService?: boolean } = {}): SpeechSynthesisVoice {
  return {
    name,
    lang,
    default: options.isDefault ?? false,
    localService: options.localService ?? true,
    voiceURI: `${name}-${lang}`,
  }
}

function speechError(error: string): SpeechSynthesisErrorEvent {
  return { error } as SpeechSynthesisErrorEvent
}

describe('speech service', () => {
  let voices: SpeechSynthesisVoice[]
  let voicesChanged: (() => void) | undefined
  const speak = vi.fn()
  const cancel = vi.fn()
  const resume = vi.fn()
  const addEventListener = vi.fn((name: string, listener: EventListenerOrEventListenerObject) => {
    if (name === 'voiceschanged') voicesChanged = listener as () => void
  })
  const removeEventListener = vi.fn()

  beforeEach(() => {
    voices = []
    voicesChanged = undefined
    vi.clearAllMocks()
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false,
        speaking: false,
        pending: false,
        getVoices: vi.fn(() => voices),
        speak,
        cancel,
        resume,
        addEventListener,
        removeEventListener,
      },
    })
    resetSpeechServiceForTests()
  })

  afterEach(() => resetSpeechServiceForTests())

  it('先讀取空清單，voiceschanged 後更新語音並在取消訂閱時移除 listener', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeToVoices(listener)
    expect(window.speechSynthesis.getVoices).toHaveBeenCalled()
    expect(listener).toHaveBeenLastCalledWith([])

    voices = [voice('English Australia', 'en-AU')]
    voicesChanged?.()
    expect(getEnglishVoices()).toEqual(voices)
    expect(listener).toHaveBeenLastCalledWith(voices)

    unsubscribe()
    expect(removeEventListener).toHaveBeenCalledWith('voiceschanged', expect.any(Function))
  })

  it('優先使用目前選擇的 voice，再選完全符合的 en-US', () => {
    const enUS = voice('English US', 'en-US')
    const preferred = voice('Preferred UK', 'en-GB')
    const candidates = [enUS, preferred]
    expect(selectEnglishVoice(candidates, 'en-US', preferred)).toBe(preferred)
    expect(selectEnglishVoice(candidates, 'en-US')).toBe(enUS)
  })

  it('沒有 en-US 但有 en-GB 時使用 en-GB，並同步 utterance.lang', () => {
    const enGB = voice('English UK', 'en-GB')
    voices = [enGB]
    speakEnglish('apple', { locale: 'en-US' })
    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.voice).toBe(enGB)
    expect(utterance.lang).toBe('en-GB')
  })

  it('辨識 en、en_US 等英文語系格式', () => {
    const candidates = [voice('Generic English', 'en'), voice('Underscore English', 'en_US'), voice('French', 'fr-FR')]
    expect(getEnglishVoices(candidates)).toEqual(candidates.slice(0, 2))
  })

  it('完全沒有 voice 時仍設定 utterance 並交給瀏覽器播放', () => {
    const result = speakEnglish('Hello!', { locale: 'en-US' })
    expect(result.ok).toBe(true)
    expect(speak).toHaveBeenCalledOnce()
    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.text).toBe('Hello!')
    expect(utterance.lang).toBe('en-US')
    expect(utterance.rate).toBe(0.75)
    expect(utterance.pitch).toBe(1)
    expect(utterance.volume).toBe(1)
    expect(utterance.voice).toBeNull()
  })

  it('paused 時 resume，連續播放時每次都先 cancel', () => {
    Object.defineProperty(window.speechSynthesis, 'paused', { configurable: true, value: true })
    speakEnglish('apple')
    speakEnglish('banana')
    expect(resume).toHaveBeenCalledTimes(2)
    expect(cancel).toHaveBeenCalledTimes(2)
    expect(speak).toHaveBeenCalledTimes(2)
  })

  it.each(['canceled', 'interrupted'])('%s 不顯示播放失敗且恢復 idle', (error) => {
    const onEnd = vi.fn()
    const onError = vi.fn()
    speakEnglish('apple', {}, { onEnd, onError })
    const utterance = speak.mock.calls[0][0] as MockUtterance
    utterance.onerror?.(speechError(error))
    expect(onError).not.toHaveBeenCalled()
    expect(onEnd).toHaveBeenCalledOnce()
  })

  it('voice-unavailable 時清除指定 voice 並只重試一次', () => {
    voices = [voice('English US', 'en-US')]
    const onError = vi.fn()
    speakEnglish('apple', { locale: 'en-US' }, { onError })
    const first = speak.mock.calls[0][0] as MockUtterance
    expect(first.voice).toBe(voices[0])

    first.onerror?.(speechError('voice-unavailable'))
    expect(speak).toHaveBeenCalledTimes(2)
    const retry = speak.mock.calls[1][0] as MockUtterance
    expect(retry.voice).toBeNull()
    expect(retry.lang).toBe('en-US')
    retry.onerror?.(speechError('voice-unavailable'))
    expect(speak).toHaveBeenCalledTimes(2)
    expect(onError).toHaveBeenCalledWith(expect.stringContaining('語音'), 'voice-unavailable')
  })
  it('自動模式優先自然英文 voice，且不把中文 default 當成英文語音', () => {
    const plainUS = voice('English US', 'en-US')
    const naturalGB = voice('Microsoft Ava Natural', 'en-GB')
    const chineseDefault = voice('Chinese Default', 'zh-TW', { isDefault: true })
    const candidates = [plainUS, chineseDefault, naturalGB]
    expect(rankEnglishVoices(candidates, 'en-US')[0]).toBe(naturalGB)
    expect(selectEnglishVoice(candidates, 'en-US')).toBe(naturalGB)
    expect(selectEnglishVoice([chineseDefault], 'en-US')).toBeUndefined()
  })

  it('以穩定 voice key 恢復手動語音，保存語音不存在時安全回退', () => {
    const enUS = voice('English US', 'en-US')
    const enAU = voice('Karen', 'en-AU')
    const savedKey = createVoiceKey(enAU)
    expect(savedKey).not.toMatch(/^\d+$/)
    expect(selectEnglishVoice([enUS, enAU], 'en-US', savedKey)).toBe(enAU)
    expect(selectEnglishVoice([enUS], 'en-US', savedKey)).toBe(enUS)
  })

  it('套用指定 speechRate 與 volume', () => {
    voices = [voice('English US', 'en-US')]
    speakEnglish('apple', { rate: 0.9, volume: 0.4 })
    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.rate).toBe(0.9)
    expect(utterance.volume).toBe(0.4)
  })

  it('Safari 未觸發 voiceschanged 時只做有限重讀，卸載後清除 timer', () => {
    vi.useFakeTimers()
    try {
      const listener = vi.fn()
      const unsubscribe = subscribeToVoices(listener)
      voices = [voice('Samantha', 'en-US')]
      vi.advanceTimersByTime(250)
      expect(listener).toHaveBeenLastCalledWith(voices)
      const callsBeforeUnmount = listener.mock.calls.length
      unsubscribe()
      vi.advanceTimersByTime(2000)
      expect(listener).toHaveBeenCalledTimes(callsBeforeUnmount)
    } finally {
      vi.useRealTimers()
    }
  })

  it('Repository 本機音訊存在時優先播放，播放拒絕時回退 TTS', async () => {
    let shouldFail = false
    class MockAudio {
      static instances: MockAudio[] = []
      paused = true
      currentTime = 0
      preload = ''
      volume = 1
      playbackRate = 1
      onplay: (() => void) | null = null
      onended: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor(public src: string) { MockAudio.instances.push(this) }
      pause = vi.fn(() => { this.paused = true })
      play = vi.fn(() => {
        if (shouldFail) return Promise.reject(new Error('missing audio'))
        this.paused = false
        this.onplay?.()
        return Promise.resolve()
      })
    }
    Object.defineProperty(window, 'Audio', { configurable: true, value: MockAudio })

    expect(playEnglish('apple', { audioAssetPath: '/audio/apple.mp3', rate: 0.9, volume: 0.5 }).ok).toBe(true)
    expect(MockAudio.instances[0]).toMatchObject({ src: '/audio/apple.mp3', playbackRate: 0.9, volume: 0.5 })
    expect(speak).not.toHaveBeenCalled()

    resetSpeechServiceForTests()
    shouldFail = true
    voices = [voice('English US', 'en-US')]
    playEnglish('banana', { audioAssetPath: '/audio/missing.mp3' })
    await Promise.resolve()
    await Promise.resolve()
    expect(speak).toHaveBeenCalledOnce()
    expect((speak.mock.calls[0][0] as MockUtterance).text).toBe('banana')
  })

})
