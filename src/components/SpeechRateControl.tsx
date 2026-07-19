import { useQuest } from '../app/QuestContext'
import { SPEECH_RATE_OPTIONS } from '../lib/settings'
import type { SpeechRate } from '../types'

export function SpeechRateControl({ label = '語速', compact = false, onRateChange }: { label?: string; compact?: boolean; onRateChange?: (rate: SpeechRate) => void }) {
  const { settings, updateSettings } = useQuest()
  const change = (rate: SpeechRate) => {
    onRateChange?.(rate)
    void updateSettings({ ...settings, speechRate: rate })
  }
  return <fieldset className={`speech-rate-control ${compact ? 'compact' : ''}`}><legend>{label}：{settings.speechRate}×</legend><div>{SPEECH_RATE_OPTIONS.map((option) => <button key={option.value} type="button" aria-pressed={settings.speechRate === option.value} onClick={() => change(option.value)}><strong>{option.value}×</strong><span>{option.label.replace('一般學習速度', '學習')}</span></button>)}</div></fieldset>
}
