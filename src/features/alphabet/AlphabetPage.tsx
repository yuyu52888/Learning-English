import { useMemo, useState } from 'react'
import type { AppPage } from '../../app/useHashNavigation'
import { useQuest } from '../../app/QuestContext'
import { alphabetById, alphabetLetters, alphabetNeighbors } from '../../data/alphabet'
import { LearningVisual } from '../../components/LearningVisual'
import { SpeakButton } from '../../components/SpeakButton'
import { SpeechRateControl } from '../../components/SpeechRateControl'
import { ProgressBar } from '../../components/ProgressBar'
import { KkPhoneticBadge } from '../../components/PronunciationPanel'
import { SentencePlayer } from '../../components/SentencePlayer'
import { AlphabetPractice } from './AlphabetPractice'
import type { ModulePracticeInput } from '../../lib/db'

type View = 'list' | 'detail' | 'practice'
type Filter = 'all' | 'completed' | 'learning' | 'new'

export function AlphabetPage({ navigate }: { navigate: (page: AppPage) => void }) {
  const { moduleProgress, completeAlphabetLetter, recordModulePractice } = useQuest()
  const [view, setView] = useState<View>('list')
  const [selectedId, setSelectedId] = useState('a')
  const [filter, setFilter] = useState<Filter>('all')
  const [message, setMessage] = useState<string>()
  const selected = alphabetById.get(selectedId) ?? alphabetLetters[0]
  const completed = useMemo(() => new Set(moduleProgress.alphabetLettersCompleted), [moduleProgress.alphabetLettersCompleted])
  const filtered = useMemo(() => alphabetLetters.filter((letter) => {
    const mastery = moduleProgress.alphabetMastery[letter.id] ?? 0
    if (filter === 'completed') return completed.has(letter.id)
    if (filter === 'learning') return !completed.has(letter.id) && mastery > 0
    if (filter === 'new') return mastery === 0 && !completed.has(letter.id)
    return true
  }), [completed, filter, moduleProgress.alphabetMastery])
  const open = (id: string) => { setSelectedId(id); setView('detail'); setMessage(undefined) }
  const savePractice = async (input: ModulePracticeInput) => {
    await recordModulePractice(input)
    setMessage('練習紀錄已儲存。')
  }

  if (view === 'practice') return <div className="page alphabet-page"><AlphabetPractice initialLetterId={selectedId} onFinish={savePractice} onBack={() => setView('detail')}/></div>

  if (view === 'detail') {
    const neighbors = alphabetNeighbors(selected.id)
    const mastery = moduleProgress.alphabetMastery[selected.id] ?? 0
    const attempts = moduleProgress.alphabetPracticeCounts[selected.id] ?? 0
    const lastPractice = moduleProgress.lastAlphabetPracticeAt
    return <div className="page alphabet-page">
      <div className="module-title-row"><button type="button" className="secondary-button" onClick={() => setView('list')}>← 字母總覽</button><div><p className="eyebrow">Alphabet lesson {selected.lessonOrder}/26</p><h1>{selected.uppercase} {selected.lowercase}</h1></div></div>
      <section className="letter-hero" aria-labelledby="letter-name-title">
        <LearningVisual asset={selected.imageAsset}/>
        <div><p className="eyebrow">字母名稱</p><h2 id="letter-name-title">{selected.letterName}</h2><p>{selected.explanationZhTw}</p><SpeakButton text={selected.letterNameAudioText} label="播放字母名稱" buttonText="播放字母名稱" sourceType="instruction" audioAssetPath={selected.audioAssetPath}/></div>
        <div className="letter-status"><strong>{completed.has(selected.id) ? '已學習' : mastery ? '學習中' : '未學習'}</strong><span>熟練度 {mastery}%</span><span>練習 {attempts} 次</span><span>{lastPractice ? '最近：' + new Date(lastPractice).toLocaleDateString('zh-TW') : '尚無練習紀錄'}</span></div>
      </section>
      <section className="module-section sound-explanation" aria-labelledby="common-sound-title">
        <p className="eyebrow">常見自然發音</p><h2 id="common-sound-title">聲音示範，不是字母名稱</h2><p>{selected.soundTipZhTw}</p><SpeakButton text={selected.soundAudioText} label="播放常見發音說明" buttonText="播放發音說明" sourceType="instruction"/>
        {selected.additionalSoundIds.length ? <p className="gentle-feedback">這個字母還有其他常見用法，現在先學最容易辨認的一種。</p> : null}
      </section>
      <section className="module-section" aria-labelledby="examples-title"><div className="section-heading"><h2 id="examples-title">生活單字</h2><span>圖片、單字與句子一起學</span></div><div className="example-learning-grid">{selected.examples.map((example) => <article key={example.id}>
        <LearningVisual asset={example.imageAsset}/><div className="example-word-title"><div><strong>{example.word}</strong><KkPhoneticBadge pronunciation={example.pronunciation}/><span>{example.meaningZhTw}</span></div><SpeakButton text={example.audioText} label="播放範例單字" compact sourceType="example" audioAssetPath={example.wordAudioPath}/></div>
        <p>{example.sentenceEn}<small>{example.sentenceZhTw}</small></p><SpeakButton text={example.sentenceEn} label="播放完整例句" buttonText="聽例句" sourceType="example" audioAssetPath={example.sentenceAudioPath}/><SentencePlayer sentence={example.sentenceEn}/>
      </article>)}</div></section>
      <section className="module-section"><SpeechRateControl label="所有字母與範例語速"/><p className="privacy-note">語速會套用到字母名稱、單字、例句與練習，重新載入後仍保留。</p></section>
      <div className="module-actions"><button type="button" className="secondary-button" disabled={!neighbors.previous} onClick={() => neighbors.previous && open(neighbors.previous.id)}>← 上一個字母</button><button type="button" className="gentle-button" onClick={() => setView('practice')}>開始短練習</button><button type="button" className="primary-button" onClick={async () => { await completeAlphabetLetter(selected.id); setMessage(selected.uppercase + ' 已標記完成！') }}>{completed.has(selected.id) ? '已完成本字母' : '完成本字母'}</button><button type="button" className="secondary-button" disabled={!neighbors.next} onClick={() => neighbors.next && open(neighbors.next.id)}>下一個字母 →</button></div>
      {message ? <p className="success-message" role="status">{message}</p> : null}
    </div>
  }

  const percent = moduleProgress.alphabetLettersCompleted.length / alphabetLetters.length * 100
  return <div className="page alphabet-page">
    <header className="module-page-header"><button type="button" className="secondary-button" onClick={() => navigate('home')}>← 回首頁</button><div className="module-mark alphabet-mark" aria-hidden="true"><span>A</span><span>a</span></div><div><p className="eyebrow">ABC 英文字母</p><h1>認識 26 個英文字母</h1><p>先分清字母名稱和常見聲音，再用圖片與生活單字練習。</p></div></header>
    <section className="module-progress-card" aria-label="英文字母整體進度"><ProgressBar value={percent} label={'已完成 ' + moduleProgress.alphabetLettersCompleted.length + '/26'}/><button type="button" className="primary-button" onClick={() => open(alphabetLetters.find((letter) => !completed.has(letter.id))?.id ?? 'a')}>繼續學習</button></section>
    <section className="module-section"><div className="filter-row" aria-label="篩選字母"><button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>全部</button><button type="button" aria-pressed={filter === 'completed'} onClick={() => setFilter('completed')}>已學習</button><button type="button" aria-pressed={filter === 'learning'} onClick={() => setFilter('learning')}>學習中</button><button type="button" aria-pressed={filter === 'new'} onClick={() => setFilter('new')}>未學習</button></div>
      <div className="alphabet-grid" aria-label="A 到 Z 字母列表">{filtered.map((letter) => { const mastery = moduleProgress.alphabetMastery[letter.id] ?? 0; return <article key={letter.id} className={completed.has(letter.id) ? 'completed' : mastery ? 'learning' : ''}><button type="button" className="letter-open" onClick={() => open(letter.id)} aria-label={'學習 ' + letter.uppercase + ' ' + letter.lowercase}><strong>{letter.uppercase}</strong><span>{letter.lowercase}</span><small>{completed.has(letter.id) ? '✓ 已學習' : mastery ? mastery + '% 學習中' : '未學習'}</small></button><SpeakButton text={letter.letterNameAudioText} label="播放字母名稱" compact sourceType="instruction"/></article> })}</div>
      {!filtered.length ? <p className="empty-message">這個篩選目前沒有字母。</p> : null}
    </section>
  </div>
}
