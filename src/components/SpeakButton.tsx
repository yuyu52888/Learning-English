import { useState } from 'react'
import { useQuest } from '../app/QuestContext'
import { useSpeech } from '../hooks/useSpeech'
import type { SpeechRate, SpeechSourceType } from '../types'

interface SpeakButtonProps {
  text: string
  label?: string
  buttonText?: string
  compact?: boolean
  rate?: SpeechRate
  sourceType?: SpeechSourceType
  onPlay?: () => void
  audioAssetPath?: string
}

export function SpeakButton({ text, label = '播放英文發音', buttonText = '聽發音', compact = false, rate, sourceType = 'vocabulary', onPlay, audioAssetPath }: SpeakButtonProps) {
  const { settings } = useQuest()
  const { message: speechMessage, speak, status } = useSpeech(settings.speechLocale, settings.voiceSelectionMode === 'manual' ? settings.selectedEnglishVoiceId : undefined)
  const [localMessage, setLocalMessage] = useState<string>()

  const handleClick = () => {
    setLocalMessage(undefined)
    if (!settings.speechEnabled) {
      setLocalMessage('英文發音已在設定中關閉。')
      return
    }
    onPlay?.()
    speak(text, { rate: rate ?? settings.speechRate, pitch: 1, volume: settings.speechVolume, sourceType, audioAssetPath })
  }

  const message = localMessage ?? speechMessage
  return (
    <span className="speak-wrap" data-speech-status={status}>
      <button className={compact ? 'icon-button' : 'speak-button'} type="button" onClick={handleClick} aria-label={`${label}：${text}`}>
        <span aria-hidden="true">🔊</span>{compact ? null : <span>{status === 'speaking' ? '播放中…' : buttonText}</span>}
      </button>
      {message ? <span className="inline-note" role="status">{message}</span> : null}
    </span>
  )
}
