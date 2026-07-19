import { useMemo, useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import { vocabularyById } from '../../data/vocabulary'
import { isDue } from '../../lib/scheduler'
import { WordCard } from '../../components/WordCard'

export function ReviewPage() {
  const { progress, completeActivity } = useQuest()
  const dueWords = useMemo(() => progress.filter((item) => isDue(item) || item.wrongCount > 0).sort((a, b) => (b.wrongCount - a.wrongCount)).map((item) => vocabularyById.get(item.vocabularyId)).filter((item) => item != null), [progress])
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [startedAt] = useState(() => new Date().toISOString())
  const [message, setMessage] = useState<string>()

  if (!dueWords.length) return <div className="page empty-state"><span aria-hidden="true">🌿</span><h1>今天的複習完成了</h1><p>新的錯題或到期單字會自動出現在這裡。</p><a className="primary-button" href="#/learn">探索新課程</a></div>
  const word = dueWords[index % dueWords.length]
  const save = async (correct: boolean) => {
    await completeActivity({ mode: '複習', themeId: word.themeId, answers: [{ vocabularyId: word.id, correct, hintsUsed: revealed ? 1 : 0, questionType: 'word-image', skillArea: 'vocabulary' }], vocabularyIds: [word.id], startedAt })
    setMessage(correct ? '✓ 記得很棒，單字升一盒！' : '已放回第一盒，等等再見一次。')
    window.setTimeout(() => { setMessage(undefined); setRevealed(false); setIndex((value) => (value + 1) % dueWords.length) }, 650)
  }
  return <div className="page review-page"><header className="page-header"><p className="eyebrow">Leitner 五盒複習</p><h1>今天要複習 {dueWords.length} 個單字</h1><p>先看圖片回想，再翻牌確認。</p></header><div className="review-card-area"><WordCard item={word} reveal={revealed} showTranslation={revealed} showExample={revealed}/>{!revealed ? <button type="button" className="primary-button" onClick={() => setRevealed(true)}>翻牌看答案</button> : null}{revealed ? <div className="review-actions"><button type="button" className="gentle-button" onClick={() => void save(false)}>再練習一次</button><button type="button" className="primary-button" onClick={() => void save(true)}>我記得了</button></div> : null}{message ? <p className="feedback correct" role="status">{message}</p> : null}</div><aside className="leitner-info"><h2>記憶盒進度</h2><div>{[1, 2, 3, 4, 5].map((box) => <span key={box}><strong>{progress.filter((item) => item.box === box).length}</strong><small>Box {box}</small></span>)}</div></aside></div>
}
