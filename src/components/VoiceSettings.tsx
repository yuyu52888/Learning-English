import { useQuest } from '../app/QuestContext'
import { useSpeech } from '../hooks/useSpeech'
import { createVoiceKey } from '../lib/speech'
import type { SpeechLocale } from '../types'

const localeOptions: Array<{ value: SpeechLocale; label: string }> = [
  { value: 'en-US', label: '美國英文 en-US' },
  { value: 'en-GB', label: '英國英文 en-GB' },
  { value: 'en-AU', label: '澳洲英文 en-AU' },
]

function voiceLabel(voice: SpeechSynthesisVoice): string {
  const service = voice.localService ? '本機／系統' : '網路'
  return `${voice.name} · ${voice.lang} · ${service}${voice.default ? ' · default' : ''}`
}

export function VoiceSettings() {
  const { settings, updateSettings } = useQuest()
  const preferredKey = settings.voiceSelectionMode === 'manual' ? settings.selectedEnglishVoiceId : undefined
  const { englishVoices, selectedVoice } = useSpeech(settings.speechLocale, preferredKey)
  const selectedAvailable = Boolean(preferredKey && englishVoices.some((voice) => createVoiceKey(voice) === preferredKey))
  const selectValue = settings.voiceSelectionMode === 'manual' && preferredKey ? preferredKey : 'auto'
  const patch = (value: Partial<typeof settings>) => void updateSettings({ ...settings, ...value })

  const selectVoice = (value: string) => {
    if (value === 'auto') {
      patch({
        voiceSelectionMode: 'auto',
        selectedEnglishVoiceId: undefined,
        selectedEnglishVoiceName: undefined,
        selectedEnglishVoiceLang: undefined,
      })
      return
    }
    const voice = englishVoices.find((item) => createVoiceKey(item) === value)
    if (!voice) {
      patch({ voiceSelectionMode: 'auto', selectedEnglishVoiceId: undefined, selectedEnglishVoiceName: undefined, selectedEnglishVoiceLang: undefined })
      return
    }
    patch({
      voiceSelectionMode: 'manual',
      selectedEnglishVoiceId: createVoiceKey(voice),
      selectedEnglishVoiceName: voice.name,
      selectedEnglishVoiceLang: voice.lang,
    })
  }

  return <div className="voice-settings">
    <label className="field">自動選擇偏好口音
      <select value={settings.speechLocale} onChange={(event) => patch({ speechLocale: event.target.value as SpeechLocale })}>
        {localeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    <label className="field">英文語音
      <select aria-label="選擇英文語音" value={selectValue} onChange={(event) => selectVoice(event.target.value)}>
        <option value="auto">自動選擇最佳英文語音</option>
        {!selectedAvailable && settings.voiceSelectionMode === 'manual' && preferredKey
          ? <option value={preferredKey} disabled>已保存語音目前不可用（播放時自動回退）</option>
          : null}
        {englishVoices.map((voice) => <option key={createVoiceKey(voice)} value={createVoiceKey(voice)}>{voiceLabel(voice)}</option>)}
      </select>
    </label>
    <div className="selected-voice-summary" aria-live="polite">
      <span>目前使用</span>
      <strong>{selectedVoice?.name ?? '瀏覽器英文預設語音'}</strong>
      <small>{selectedVoice ? voiceLabel(selectedVoice) : `${settings.speechLocale} · 由瀏覽器決定`}</small>
    </div>
    <button type="button" className="secondary-button" disabled={settings.voiceSelectionMode === 'auto'} onClick={() => selectVoice('auto')}>恢復自動選擇</button>
    <label className="field volume-field">英文語音音量：{Math.round(settings.speechVolume * 100)}%
      <input aria-label="英文語音音量" type="range" min="0" max="1" step="0.1" value={settings.speechVolume} onChange={(event) => patch({ speechVolume: Number(event.target.value) })}/>
    </label>
  </div>
}
