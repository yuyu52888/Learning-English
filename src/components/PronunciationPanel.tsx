import type { WordPronunciation } from '../types'
import { useQuest } from '../app/QuestContext'
import { SpeakButton } from './SpeakButton'

export function KkPhoneticBadge({ pronunciation, text }: { pronunciation: WordPronunciation; text?: string }) {
  const { settings } = useQuest()
  if (!settings.kkDisplayEnabled) return null
  return <span className="kk-badge" title={pronunciation.notesZhTw}>{text ? `${text} ` : ''}KK：{pronunciation.kk}</span>
}

export function PronunciationPanel({ title, pronunciation, audioText }: { title: string; pronunciation: WordPronunciation; audioText: string }) {
  return <section className="pronunciation-panel" aria-label={`${title} 的 KK 音標`}>
    <strong>{title}</strong><KkPhoneticBadge pronunciation={pronunciation}/>
    {pronunciation.syllables?.length ? <span>音節：{pronunciation.syllables.join(' · ')}</span> : null}
    {pronunciation.notesZhTw ? <p>{pronunciation.notesZhTw}</p> : null}
    <SpeakButton text={audioText} label={`播放 ${title} 發音`} compact sourceType="instruction" audioAssetPath={pronunciation.audioAssetPath}/>
  </section>
}
