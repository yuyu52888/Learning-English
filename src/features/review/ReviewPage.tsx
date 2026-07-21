import { useMemo, useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import { selectReviewSessionItems } from '../../lib/ReviewScheduler'
import type { ReviewItem, ReviewResult } from '../../types'
import { vocabularyById } from '../../data/vocabulary'

function prompt(item: ReviewItem): string {
  if (item.domain === 'vocabulary') return vocabularyById.get(item.sourceId)?.word ?? item.sourceId
  return item.sourceId.toUpperCase()
}

export function ReviewPage() {
  const { moduleProgress, recordStagedReviewResult } = useQuest()
  const [count, setCount] = useState(5)
  const [session, setSession] = useState<ReviewItem[]>()
  const [index, setIndex] = useState(0)
  const [hint, setHint] = useState(false)
  const items = useMemo(() => selectReviewSessionItems(moduleProgress.reviewItems, count), [moduleProgress.reviewItems, count])
  const active = session?.[index]
  const answer = async (result: ReviewResult) => {
    if (!active || !session) return
    const final = index === session.length - 1
    await recordStagedReviewResult(active.id, result, !hint && result === 'correct', final)
    if (final) { setSession(undefined); setIndex(0); setHint(false); return }
    setIndex((value) => value + 1); setHint(false)
  }
  if (session && !active) setSession(undefined)
  return <main className="page staged-review-page"><header className="page-header"><p className="eyebrow">階段性複習</p><h1>今天有 {items.length} 題需要加強</h1><p>錯題、提示題與逾期題會優先出現；所有進度只保存在這台裝置。</p></header>{(!session || !active) ? <section className="review-start-card"><div className="review-summary"><strong>{moduleProgress.reviewDueCount}</strong><span>到期複習題</span></div><div className="segmented" aria-label="選擇複習題數"><button className={count === 5 ? 'active' : ''} onClick={() => setCount(5)}>5 題</button><button className={count === 10 ? 'active' : ''} onClick={() => setCount(10)}>10 題</button></div>{items.length ? <button type="button" className="primary-button" onClick={() => { setSession(items); setIndex(0) }}>開始複習</button> : <p className="empty-message">目前沒有到期題目。完成字母、自然發音或單字測驗後，系統會在這裡安排複習。</p>}</section> : <section className="review-session" aria-live="polite"><p>第 {index + 1} / {session.length} 題 · {active.domain}</p><article className="review-question"><h2>{prompt(active)}</h2><p>{hint ? '提示：這題需要再多練一次。' : '先想想看，再選擇你的狀況。'}</p></article>{!hint ? <button type="button" className="secondary-button" onClick={() => setHint(true)}>顯示提示</button> : null}<div className="review-actions"><button type="button" className="gentle-button" onClick={() => void answer('incorrect')}>還不會</button><button type="button" className="secondary-button" onClick={() => void answer('hinted')}>看提示後會</button><button type="button" className="primary-button" onClick={() => void answer('correct')}>我記得了</button></div></section>}</main>
}