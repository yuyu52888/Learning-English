import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  getSpeechEngineState,
  isSpeechSupported,
  playEnglish,
  rankEnglishVoices,
  selectEnglishVoice,
  subscribeToSpeechState,
  subscribeToVoices,
  type SpeechEngineState,
  type SpeechLocale,
  type SpeechOptions,
  type SpeechResult,
} from '../lib/speech'

type SpeechStatus = 'idle' | 'speaking' | 'error'

export function useSpeech(locale: SpeechLocale = 'en-US', preferredVoiceKey?: string) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [engineState, setEngineState] = useState<SpeechEngineState>(() => getSpeechEngineState())
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [message, setMessage] = useState<string>()
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    const unsubscribeVoices = subscribeToVoices(setVoices)
    const unsubscribeState = subscribeToSpeechState(setEngineState)
    return () => {
      mounted.current = false
      unsubscribeVoices()
      unsubscribeState()
    }
  }, [])

  const englishVoices = useMemo(() => rankEnglishVoices(voices, locale), [locale, voices])
  const selectedVoice = useMemo(() => selectEnglishVoice(voices, locale, preferredVoiceKey), [locale, preferredVoiceKey, voices])

  const speak = useCallback((text: string, options: Omit<SpeechOptions, 'locale' | 'preferredVoice' | 'preferredVoiceKey'> = {}): SpeechResult => {
    setMessage(undefined)
    const result = playEnglish(text, { ...options, locale, preferredVoice: selectedVoice }, {
      onStart: () => { if (mounted.current) setStatus('speaking') },
      onEnd: () => { if (mounted.current) setStatus('idle') },
      onError: (errorMessage) => {
        if (!mounted.current) return
        setStatus('error')
        setMessage(errorMessage)
      },
    })
    if (!result.ok) {
      setStatus('error')
      setMessage(result.message)
    }
    return result
  }, [locale, selectedVoice])

  return {
    supported: isSpeechSupported(),
    voices,
    englishVoices,
    selectedVoice,
    engineState,
    status,
    message,
    speak,
  }
}
