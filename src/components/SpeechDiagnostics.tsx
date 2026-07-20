import { useSpeech } from '../hooks/useSpeech'
import { NO_ENGLISH_VOICE_MESSAGE, type SpeechLocale } from '../lib/speech'
import '../styles/speech.css'

function yesNo(value: boolean): string {
  return value ? '是' : '否'
}

export function SpeechDiagnostics({ locale, preferredVoiceKey }: { locale: SpeechLocale; preferredVoiceKey?: string }) {
  const { supported, voices, englishVoices, selectedVoice, engineState } = useSpeech(locale, preferredVoiceKey)

  return (
    <div className="speech-diagnostic" aria-live="polite">
      <h3>語音診斷</h3>
      <dl>
        <div><dt>支援 speechSynthesis</dt><dd>{yesNo(supported)}</dd></div>
        <div><dt>全部 voice</dt><dd>{voices.length}</dd></div>
        <div><dt>英文 voice</dt><dd>{englishVoices.length}</dd></div>
        <div><dt>目前 voice</dt><dd>{selectedVoice?.name ?? '瀏覽器預設'}</dd></div>
        <div><dt>語系</dt><dd>{selectedVoice?.lang || locale}</dd></div>
        <div><dt>default</dt><dd>{selectedVoice ? yesNo(selectedVoice.default) : '由瀏覽器決定'}</dd></div>
        <div><dt>localService</dt><dd>{selectedVoice ? yesNo(selectedVoice.localService) : '由瀏覽器決定'}</dd></div>
        <div><dt>speaking</dt><dd>{yesNo(engineState.speaking)}</dd></div>
        <div><dt>pending</dt><dd>{yesNo(engineState.pending)}</dd></div>
        <div><dt>paused</dt><dd>{yesNo(engineState.paused)}</dd></div>
      </dl>
      {englishVoices.length === 0 ? <p className="speech-warning">{NO_ENGLISH_VOICE_MESSAGE}</p> : null}
      {engineState.lastError ? <p className="speech-error" role="status">最近錯誤：{engineState.lastError}<br/><small>{engineState.lastErrorMessage}</small></p> : null}
    </div>
  )
}
