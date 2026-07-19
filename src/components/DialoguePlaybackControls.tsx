import { useEffect } from 'react'
import { useQuest } from '../app/QuestContext'
import { useSpeech } from '../hooks/useSpeech'
import { pauseSpeaking, resumeSpeaking, stopSpeaking } from '../lib/speech'

export function DialoguePlaybackControls({ lines }: { lines: string[] }) {
  const { settings } = useQuest()
  const { engineState, message, speak } = useSpeech(settings.speechLocale)
  const fullText = lines.map((line) => line.trim().replace(/[.!?]?$/, '.')).join(' ... ')
  useEffect(() => () => stopSpeaking(), [])
  const play = () => speak(fullText, { rate: settings.speechRate, sourceType: 'dialogue' })
  return <div className="dialogue-playback" aria-label="整段對話播放控制">
    <button type="button" className="speak-button" onClick={play}>🔊 {engineState.activeText === fullText ? '重新開始' : '整段播放'}</button>
    <button type="button" className="secondary-button" disabled={!engineState.speaking || engineState.paused} onClick={pauseSpeaking}>暫停</button>
    <button type="button" className="secondary-button" disabled={!engineState.paused} onClick={resumeSpeaking}>繼續</button>
    <button type="button" className="secondary-button" disabled={!engineState.speaking && !engineState.pending && !engineState.paused} onClick={stopSpeaking}>停止</button>
    {message ? <span className="inline-note" role="status">{message}</span> : null}
  </div>
}
