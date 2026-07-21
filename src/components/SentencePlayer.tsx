import { useEffect, useRef, useState } from 'react'
import { useQuest } from '../app/QuestContext'
import { getWordGapMs, pauseSpeaking, resumeSpeaking, speakEnglish, stopSpeaking } from '../lib/speech'

export function tokenizeEnglishSentence(sentence: string): string[] {
  return sentence.match(/[A-Za-z]+(?:['’][A-Za-z]+)?|\d+(?:\.\d+)?|[^\s]/g) ?? []
}

function isPlayableToken(token: string): boolean {
  return /[A-Za-z0-9]/.test(token)
}

export function SentencePlayer({ sentence, label = '例句逐字播放' }: { sentence: string; label?: string }) {
  const { settings } = useQuest()
  const tokens = tokenizeEnglishSentence(sentence)
  const [activeIndex, setActiveIndex] = useState<number>()
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  const session = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const stop = () => {
    session.current += 1
    if (timer.current) clearTimeout(timer.current)
    timer.current = undefined
    stopSpeaking()
    setPlaying(false)
    setPaused(false)
    setActiveIndex(undefined)
  }
  useEffect(() => stop, [])

  const playWords = (index: number, id: number) => {
    if (id !== session.current || index >= tokens.length) { if (id === session.current) stop(); return }
    setActiveIndex(index)
    const result = speakEnglish(tokens[index], { locale: settings.speechLocale, rate: settings.speechRate, volume: settings.speechVolume }, {
      onEnd: () => {
        if (id !== session.current) return
        timer.current = setTimeout(() => playWords(index + 1, id), getWordGapMs(settings.speechRate))
      },
      onError: () => { if (id === session.current) stop() },
    })
    if (!result.ok) stop()
  }
  const startAt = (index: number) => {
    if (!settings.speechEnabled || !isPlayableToken(tokens[index] ?? '')) return
    stop()
    const id = ++session.current
    setPlaying(true)
    playWords(index, id)
  }
  const start = () => startAt(0)
  const togglePause = () => {
    if (!playing) return
    if (paused) { resumeSpeaking(); setPaused(false) } else { pauseSpeaking(); setPaused(true) }
  }

  return <section className="sentence-player" aria-label={label}>
    <p className="sentence-player__tokens" aria-live="polite">{tokens.map((token, index) => isPlayableToken(token)
      ? <button key={`${token}-${index}`} type="button" className={activeIndex === index ? 'is-active' : ''} onClick={() => startAt(index)} aria-label={`從 ${token} 開始播放`}>{token}</button>
      : <span key={`${token}-${index}`} aria-hidden="true">{token}</span>)}</p>
    <div className="sentence-player__controls">
      <button type="button" onClick={start} aria-label={`逐字播放：${sentence}`}>逐字播放</button>
      <button type="button" onClick={togglePause} disabled={!playing}>{paused ? '繼續' : '暫停'}</button>
      <button type="button" onClick={stop} disabled={!playing}>停止</button>
      <button type="button" onClick={start}>重新播放</button>
    </div>
  </section>
}