import { safeSpeechRate, safeSpeechVolume } from './settings'
import type { SpeechLocale, SpeechRate, SpeechSourceType } from '../types'
export type { SpeechLocale } from '../types'

export interface SpeechOptions {
  locale?: SpeechLocale
  rate?: number
  pitch?: number
  volume?: number
  preferredVoice?: SpeechSynthesisVoice
  preferredVoiceKey?: string
  audioAssetPath?: string
  sourceType?: SpeechSourceType
}

export interface SpeechCallbacks {
  onStart?: () => void
  onEnd?: () => void
  onError?: (message: string, error?: string) => void
}

export interface SpeechEngineState {
  speaking: boolean
  pending: boolean
  paused: boolean
  activeText?: string
  activeVoiceName?: string
  activeVoiceLang?: string
  lastError?: string
  lastErrorMessage?: string
}

export type SpeechResult = { ok: true } | { ok: false; message: string }
export type VoiceListener = (voices: SpeechSynthesisVoice[]) => void
export type SpeechStateListener = (state: SpeechEngineState) => void

export const NO_ENGLISH_VOICE_MESSAGE = '此裝置目前沒有偵測到英文語音，請檢查系統文字轉語音設定。'

let cachedVoices: SpeechSynthesisVoice[] = []
let listeningForVoiceChanges = false
let voiceRefreshTimers: Array<ReturnType<typeof setTimeout>> = []
let activeUtterance: SpeechSynthesisUtterance | undefined
let activeAudio: HTMLAudioElement | undefined
let activeText: string | undefined
let activeVoice: SpeechSynthesisVoice | undefined
let lastError: string | undefined
let lastErrorMessage: string | undefined
let voiceSubscribers = new Set<VoiceListener>()
let stateSubscribers = new Set<SpeechStateListener>()
let intentionallyCancelled = new WeakSet<SpeechSynthesisUtterance>()
let defaultSpeechRate: SpeechRate = 0.5

export function getWordGapMs(rate: SpeechRate): number {
  if (rate <= 0.4) return 420
  if (rate <= 0.5) return 300
  if (rate <= 0.7) return 200
  return 120
}

function getSynthesis(): SpeechSynthesis | undefined {
  if (typeof window === 'undefined' || !("speechSynthesis" in window)) return undefined
  return window.speechSynthesis
}

export function isSpeechSupported(): boolean {
  return Boolean(getSynthesis()) && typeof window.SpeechSynthesisUtterance === 'function'
}

function normalizeLang(lang: string): string {
  return lang.trim().toLowerCase().replaceAll('_', '-')
}

function isEnglishVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = normalizeLang(voice.lang)
  return lang === 'en' || lang.startsWith('en-') || voice.name.toLowerCase().includes('english')
}

export function createVoiceKey(voice: Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>): string {
  return [voice.name.trim(), normalizeLang(voice.lang), voice.localService ? 'local' : 'remote'].map(encodeURIComponent).join('|')
}

function sameVoice(left: SpeechSynthesisVoice, right: SpeechSynthesisVoice): boolean {
  return createVoiceKey(left) === createVoiceKey(right) || Boolean(left.voiceURI && left.voiceURI === right.voiceURI)
}

function currentVoice(voices: SpeechSynthesisVoice[], preferred?: SpeechSynthesisVoice | string): SpeechSynthesisVoice | undefined {
  if (!preferred) return undefined
  const key = typeof preferred === 'string' ? preferred : createVoiceKey(preferred)
  return voices.find((voice) => createVoiceKey(voice) === key || (typeof preferred !== 'string' && sameVoice(voice, preferred)))
}

export function getSpeechEngineState(): SpeechEngineState {
  const synthesis = getSynthesis()
  return {
    speaking: Boolean(activeAudio && !activeAudio.paused) || (synthesis?.speaking ?? false),
    pending: synthesis?.pending ?? false,
    paused: synthesis?.paused ?? false,
    activeText,
    activeVoiceName: activeVoice?.name,
    activeVoiceLang: activeVoice?.lang,
    lastError,
    lastErrorMessage,
  }
}

function notifySpeechState(): void {
  const snapshot = getSpeechEngineState()
  stateSubscribers.forEach((listener) => listener(snapshot))
}

function refreshVoices(): SpeechSynthesisVoice[] {
  const synthesis = getSynthesis()
  if (!synthesis) cachedVoices = []
  else {
    try { cachedVoices = synthesis.getVoices() }
    catch { cachedVoices = [] }
  }
  voiceSubscribers.forEach((listener) => listener([...cachedVoices]))
  notifySpeechState()
  return cachedVoices
}

function clearVoiceRefreshTimers(): void {
  voiceRefreshTimers.forEach((timer) => clearTimeout(timer))
  voiceRefreshTimers = []
}

function scheduleVoiceRefreshes(): void {
  clearVoiceRefreshTimers()
  if (cachedVoices.length || voiceSubscribers.size === 0) return
  for (const delay of [250, 1000]) {
    voiceRefreshTimers.push(setTimeout(() => {
      if (voiceSubscribers.size === 0) return
      refreshVoices()
    }, delay))
  }
}

function handleVoicesChanged(): void {
  refreshVoices()
  if (cachedVoices.length) clearVoiceRefreshTimers()
}

export function subscribeToVoices(listener: VoiceListener): () => void {
  voiceSubscribers.add(listener)
  const synthesis = getSynthesis()
  if (synthesis && !listeningForVoiceChanges) {
    synthesis.addEventListener('voiceschanged', handleVoicesChanged)
    listeningForVoiceChanges = true
  }
  const initialVoices = refreshVoices()
  if (initialVoices.length === 0) scheduleVoiceRefreshes()

  return () => {
    voiceSubscribers.delete(listener)
    if (voiceSubscribers.size === 0) {
      clearVoiceRefreshTimers()
      if (synthesis && listeningForVoiceChanges) {
        synthesis.removeEventListener('voiceschanged', handleVoicesChanged)
        listeningForVoiceChanges = false
      }
    }
  }
}

export function subscribeToSpeechState(listener: SpeechStateListener): () => void {
  stateSubscribers.add(listener)
  listener(getSpeechEngineState())
  return () => { stateSubscribers.delete(listener) }
}

const naturalVoiceKeywords = ['natural', 'neural', 'enhanced', 'premium', 'siri', 'samantha', 'ava', 'allison', 'susan', 'karen', 'daniel', 'microsoft', 'google']

function voiceQualityScore(voice: SpeechSynthesisVoice, locale: SpeechLocale): number {
  const name = voice.name.toLowerCase()
  const quality = naturalVoiceKeywords.reduce((score, keyword, index) => name.includes(keyword) ? Math.max(score, 360 - index * 10) : score, 0)
  const lang = normalizeLang(voice.lang)
  const localeScore = lang === normalizeLang(locale) ? 80 : lang === 'en-us' ? 60 : lang === 'en-gb' ? 50 : lang === 'en-au' ? 40 : 10
  return quality + localeScore + (voice.localService ? 8 : 0) + (voice.default ? 4 : 0)
}

export function getEnglishVoices(voices = cachedVoices): SpeechSynthesisVoice[] {
  return voices.filter(isEnglishVoice)
}

export function rankEnglishVoices(voices: SpeechSynthesisVoice[], locale: SpeechLocale): SpeechSynthesisVoice[] {
  return getEnglishVoices(voices).sort((left, right) => {
    const scoreDifference = voiceQualityScore(right, locale) - voiceQualityScore(left, locale)
    if (scoreDifference) return scoreDifference
    const nameDifference = left.name.localeCompare(right.name)
    return nameDifference || normalizeLang(left.lang).localeCompare(normalizeLang(right.lang))
  })
}

export function selectEnglishVoice(voices: SpeechSynthesisVoice[], locale: SpeechLocale, preferred?: SpeechSynthesisVoice | string): SpeechSynthesisVoice | undefined {
  const englishVoices = getEnglishVoices(voices)
  return currentVoice(englishVoices, preferred) ?? rankEnglishVoices(englishVoices, locale)[0]
}

function speechErrorMessage(error?: string): string {
  switch (error) {
    case 'not-allowed': return '瀏覽器阻擋了語音播放，請再次點擊發音按鈕。'
    case 'language-unavailable': return '目前語音不支援英文，已嘗試其他英文或預設語音。請檢查系統文字轉語音設定。'
    case 'voice-unavailable': return '選擇的語音目前無法使用，已改用瀏覽器預設語音但仍未成功。'
    case 'synthesis-unavailable': return '此裝置目前不支援文字轉語音，請檢查系統語音引擎。'
    case 'synthesis-failed': return '裝置的文字轉語音引擎播放失敗，請重新啟動瀏覽器後再試。'
    case 'audio-busy': return '音訊裝置目前忙碌，請稍後再點擊一次。'
    case 'network': return '網路語音無法使用，已嘗試本機或預設語音但仍未成功。'
    default: return '語音初始化失敗，請重新點擊；若持續發生，請檢查瀏覽器主控台中的錯誤代碼。'
  }
}

function logSpeechEvent(eventName: 'speak' | 'start' | 'end' | 'error', text: string, voice: SpeechSynthesisVoice | undefined, error?: string): void {
  if (!import.meta.env.DEV) return
  const synthesis = getSynthesis()
  const details = {
    text,
    voiceName: voice?.name ?? 'browser-default',
    voiceLang: voice?.lang ?? 'en-US',
    speaking: synthesis?.speaking ?? false,
    pending: synthesis?.pending ?? false,
    paused: synthesis?.paused ?? false,
    error,
  }
  const severeError = eventName === 'error' && error !== 'canceled' && error !== 'interrupted'
  if (severeError) console.error('[English Quest speech:error]', details)
  else console.info(`[English Quest speech:${eventName}]`, details)
}

function clearActive(utterance: SpeechSynthesisUtterance): void {
  if (activeUtterance !== utterance) return
  activeUtterance = undefined
  activeText = undefined
  activeVoice = undefined
}

function stopActiveAudio(): void {
  const audio = activeAudio
  if (!audio) return
  activeAudio = undefined
  audio.onplay = null
  audio.onended = null
  audio.onerror = null
  try {
    audio.pause()
    audio.currentTime = 0
  } catch { /* Some mobile engines throw while media metadata is unavailable. */ }
  activeText = undefined
  activeVoice = undefined
}

function retryVoiceFor(error: string, voices: SpeechSynthesisVoice[], locale: SpeechLocale, failedVoice?: SpeechSynthesisVoice): SpeechSynthesisVoice | undefined {
  if (error === 'voice-unavailable') return undefined
  const candidates = failedVoice ? voices.filter((voice) => !sameVoice(voice, failedVoice)) : voices
  if (error === 'network') {
    return selectEnglishVoice(candidates.filter((voice) => voice.localService), locale)
  }
  return selectEnglishVoice(candidates, locale)
}

export function speakEnglish(text: string, options: SpeechOptions = {}, callbacks: SpeechCallbacks = {}): SpeechResult {
  if (!isSpeechSupported()) return { ok: false, message: '這個瀏覽器目前無法播放語音，請跟著英文文字一起讀。' }
  if (!text.trim()) return { ok: false, message: '沒有可播放的英文內容。' }

  const synthesis = window.speechSynthesis
  const locale = options.locale ?? 'en-US'
  const voices = refreshVoices()
  const firstVoice = selectEnglishVoice(voices, locale, options.preferredVoiceKey ?? options.preferredVoice)
  lastError = undefined
  lastErrorMessage = undefined

  const playAttempt = (voice: SpeechSynthesisVoice | undefined, retryCount: number): void => {
    if (activeUtterance) intentionallyCancelled.add(activeUtterance)
    synthesis.cancel()
    if (synthesis.paused) synthesis.resume()

    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.lang = voice?.lang.trim() || locale
    utterance.rate = safeSpeechRate(options.rate ?? defaultSpeechRate)
    utterance.pitch = options.pitch ?? 1
    utterance.volume = safeSpeechVolume(options.volume)
    if (voice) utterance.voice = voice

    utterance.onstart = () => {
      if (activeUtterance !== utterance) return
      logSpeechEvent('start', text, voice)
      notifySpeechState()
      callbacks.onStart?.()
    }
    utterance.onend = () => {
      const isCurrent = activeUtterance === utterance
      logSpeechEvent('end', text, voice)
      clearActive(utterance)
      notifySpeechState()
      if (isCurrent) callbacks.onEnd?.()
    }
    utterance.onerror = (event) => {
      const error = event.error || 'unknown'
      const isCurrent = activeUtterance === utterance
      logSpeechEvent('error', text, voice, error)
      clearActive(utterance)

      if (intentionallyCancelled.has(utterance) || error === 'canceled' || error === 'interrupted') {
        notifySpeechState()
        if (isCurrent) callbacks.onEnd?.()
        return
      }
      // Late events from older utterances must not retry or overwrite the
      // playback state requested by the learner's latest tap.
      if (!isCurrent) return

      lastError = error
      const recoverable = error === 'voice-unavailable' || error === 'language-unavailable' || error === 'network'
      if (retryCount === 0 && recoverable) {
        lastErrorMessage = '已自動切換其他語音重試一次。'
        notifySpeechState()
        const latestVoices = refreshVoices()
        const retryVoice = retryVoiceFor(error, latestVoices, locale, voice)
        try {
          playAttempt(retryVoice, 1)
        } catch (retryError) {
          activeUtterance = undefined
          activeText = undefined
          activeVoice = undefined
          lastError = retryError instanceof Error ? retryError.name : 'exception'
          const message = speechErrorMessage()
          lastErrorMessage = message
          logSpeechEvent('error', text, retryVoice, lastError)
          notifySpeechState()
          callbacks.onError?.(message, retryError instanceof Error ? retryError.message : String(retryError))
        }
        return
      }

      const message = speechErrorMessage(error)
      lastErrorMessage = message
      notifySpeechState()
      callbacks.onError?.(message, error)
    }

    activeUtterance = utterance
    activeText = text
    activeVoice = voice
    logSpeechEvent('speak', text, voice)
    notifySpeechState()
    synthesis.speak(utterance)
  }

  try {
    playAttempt(firstVoice, 0)
    return { ok: true }
  } catch (error) {
    activeUtterance = undefined
    activeText = undefined
    activeVoice = undefined
    lastError = error instanceof Error ? error.name : 'exception'
    const message = speechErrorMessage()
    lastErrorMessage = message
    logSpeechEvent('error', text, firstVoice, lastError)
    notifySpeechState()
    callbacks.onError?.(message, error instanceof Error ? error.message : String(error))
    return { ok: false, message }
  }
}

export function playEnglish(text: string, options: SpeechOptions = {}, callbacks: SpeechCallbacks = {}): SpeechResult {
  const audioAssetPath = options.audioAssetPath?.trim()
  if (!audioAssetPath || typeof window === 'undefined' || typeof window.Audio !== 'function') {
    return speakEnglish(text, options, callbacks)
  }
  if (!text.trim()) return { ok: false, message: '沒有可播放的英文內容。' }

  stopSpeaking()
  const audio = new window.Audio(audioAssetPath)
  let fallbackStarted = false
  const fallbackToSpeech = (): SpeechResult => {
    if (fallbackStarted) return { ok: true }
    fallbackStarted = true
    stopActiveAudio()
    const result = speakEnglish(text, { ...options, audioAssetPath: undefined }, callbacks)
    if (!result.ok) callbacks.onError?.(result.message)
    return result
  }

  activeAudio = audio
  activeText = text
  activeVoice = undefined
  audio.preload = 'auto'
  audio.volume = safeSpeechVolume(options.volume)
  audio.playbackRate = safeSpeechRate(options.rate ?? defaultSpeechRate)
  audio.onplay = () => {
    if (activeAudio !== audio) return
    notifySpeechState()
    callbacks.onStart?.()
  }
  audio.onended = () => {
    if (activeAudio !== audio) return
    activeAudio = undefined
    activeText = undefined
    notifySpeechState()
    callbacks.onEnd?.()
  }
  audio.onerror = () => { fallbackToSpeech() }
  notifySpeechState()

  try {
    const playPromise = audio.play()
    playPromise?.catch(() => { fallbackToSpeech() })
    return { ok: true }
  } catch {
    return fallbackToSpeech()
  }
}

export function setDefaultSpeechRate(rate: unknown): SpeechRate {
  defaultSpeechRate = safeSpeechRate(rate)
  return defaultSpeechRate
}

export function getDefaultSpeechRate(): SpeechRate {
  return defaultSpeechRate
}

export function pauseSpeaking(): void {
  if (activeAudio && !activeAudio.paused) {
    activeAudio.pause()
    notifySpeechState()
    return
  }
  const synthesis = getSynthesis()
  if (!synthesis || (!synthesis.speaking && !synthesis.pending) || synthesis.paused) return
  synthesis.pause()
  notifySpeechState()
}

export function resumeSpeaking(): void {
  if (activeAudio?.paused) {
    void activeAudio.play().catch(() => undefined)
    notifySpeechState()
    return
  }
  const synthesis = getSynthesis()
  if (!synthesis?.paused) return
  synthesis.resume()
  notifySpeechState()
}
export function stopSpeaking(): void {
  stopActiveAudio()
  const synthesis = getSynthesis()
  if (!synthesis) { notifySpeechState(); return }
  if (activeUtterance) intentionallyCancelled.add(activeUtterance)
  synthesis.cancel()
  if (synthesis.paused) synthesis.resume()
  activeUtterance = undefined
  activeText = undefined
  activeVoice = undefined
  notifySpeechState()
}

export function resetSpeechServiceForTests(): void {
  const synthesis = getSynthesis()
  if (synthesis && listeningForVoiceChanges) synthesis.removeEventListener('voiceschanged', handleVoicesChanged)
  clearVoiceRefreshTimers()
  stopActiveAudio()
  cachedVoices = []
  listeningForVoiceChanges = false
  activeUtterance = undefined
  activeAudio = undefined
  activeText = undefined
  activeVoice = undefined
  lastError = undefined
  lastErrorMessage = undefined
  voiceSubscribers = new Set<VoiceListener>()
  stateSubscribers = new Set<SpeechStateListener>()
  intentionallyCancelled = new WeakSet<SpeechSynthesisUtterance>()
  defaultSpeechRate = 0.5
}
