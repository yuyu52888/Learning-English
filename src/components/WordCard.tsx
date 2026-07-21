import { useQuest } from '../app/QuestContext'
import { themes } from '../data/themes'
import type { VocabularyExample, VocabularyItem } from '../types'
import { SpeechRateControl } from './SpeechRateControl'
import { SpeakButton } from './SpeakButton'
import { SentencePlayer } from './SentencePlayer'
import { VocabularyVisual } from './VocabularyVisual'

const partOfSpeechLabels: Record<VocabularyItem['partOfSpeech'], string> = {
  noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', preposition: '介系詞', phrase: '片語', other: '其他',
}

export function WordCard({
  item,
  example = item.examples[0],
  reveal = true,
  selected = false,
  showTranslation = true,
  showExample = true,
  showRateControl = true,
  onClick,
}: {
  item: VocabularyItem
  example?: VocabularyExample
  reveal?: boolean
  selected?: boolean
  showTranslation?: boolean
  showExample?: boolean
  showRateControl?: boolean
  onClick?: () => void
}) {
  const { progress = [] } = useQuest()
  const mastery = progress.find((entry) => entry.vocabularyId === item.id)
  const theme = themes.find((entry) => entry.id === item.themeId)
  return <article className={`word-card learning-word-card ${selected ? 'selected' : ''}`}>
    <VocabularyVisual visual={item.visual}/>
    {reveal ? <>
      <strong className="word-en">{item.word}</strong>
      {showTranslation ? <div className="word-meaning"><span className="word-zh">{item.contextMeaningZhTw}</span><small>{partOfSpeechLabels[item.partOfSpeech]}</small>{item.alternativeMeaningsZhTw.length ? <span>其他意思：{item.alternativeMeaningsZhTw.join('、')}</span> : null}</div> : null}
      <SpeakButton text={item.word} label="播放單字發音" buttonText="英文發音" sourceType="vocabulary" audioAssetPath={item.wordAudioPath ?? item.audioSrc}/>
      {showExample && example ? <div className="word-example"><p>{example.text}</p>{showTranslation ? <p className="example-zh">{example.zhTW}</p> : null}<SpeakButton text={example.audioText} label="播放例句" buttonText="聽例句" sourceType="example" audioAssetPath={example.sentenceAudioPath ?? item.sentenceAudioPath}/><SentencePlayer sentence={example.text}/></div> : null}
      <dl className="word-meta"><div><dt>生活主題</dt><dd>{theme?.titleZhTW ?? item.themeId}</dd></div><div><dt>難度</dt><dd>Level {example?.difficulty ?? (item.gradeBand === 'A' ? 1 : item.gradeBand === 'B' ? 2 : 3)}</dd></div><div><dt>熟練度</dt><dd>{mastery ? `Box ${mastery.box}` : '新單字'}</dd></div></dl>
      {showRateControl ? <SpeechRateControl compact label="發音語速"/> : null}
      {onClick ? <button type="button" className="secondary-button" onClick={onClick}>選擇這個單字</button> : null}
    </> : <span className="word-hidden">先看圖片想一想英文單字。</span>}
  </article>
}
