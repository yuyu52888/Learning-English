import { useMemo, useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import { themes } from '../../data/themes'
import { vocabulary, vocabularyById, vocabularyForGrade } from '../../data/vocabulary'
import { createQuiz } from '../../lib/quiz'
import { isSpeechSupported } from '../../lib/speech'
import type { AnswerRecord, LearningSession, QuizQuestion, VocabularyItem, WordProgress } from '../../types'
import { QuizQuestionView, type QuizAnswerDetails } from '../../components/QuizQuestionView'
import { SpeakButton } from '../../components/SpeakButton'

type Source = 'grade' | 'theme' | 'mistakes' | 'week'

function personalizedPool(pool: VocabularyItem[], progress: WordProgress[], count: number): VocabularyItem[] {
  const performance = new Map(progress.map((item) => [item.vocabularyId, item]))
  return [...pool].sort((left, right) => {
    const a = performance.get(left.id)
    const b = performance.get(right.id)
    const aNeed = (a?.wrongCount ?? 0) * 4 + (a?.hintCount ?? 0) * 2 - (a?.box ?? 0)
    const bNeed = (b?.wrongCount ?? 0) * 4 + (b?.hintCount ?? 0) * 2 - (b?.box ?? 0)
    return bNeed - aNeed
  }).slice(0, Math.max(20, count * 4))
}

function QuizRunner({ pool, count, sourceLabel, onClose, onReviewMistakes }: { pool: VocabularyItem[]; count: number; sourceLabel: string; onClose: () => void; onReviewMistakes: (ids: string[]) => void }) {
  const { completeActivity } = useQuest()
  const [questions] = useState<QuizQuestion[]>(() => createQuiz(pool, count, isSpeechSupported()))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [feedback, setFeedback] = useState<boolean>()
  const [startedAt] = useState(() => new Date().toISOString())
  const [result, setResult] = useState<LearningSession>()
  const question = questions[index]

  const answer = (correct: boolean, details?: QuizAnswerDetails) => {
    if (feedback !== undefined) return
    setAnswers((current) => [...current, { vocabularyId: question.vocabularyId, correct, ...details }])
    setFeedback(correct)
  }
  const next = async () => {
    setFeedback(undefined)
    if (index + 1 < questions.length) { setIndex((value) => value + 1); return }
    const session = await completeActivity({ mode: '測驗', themeId: sourceLabel, answers, vocabularyIds: questions.map((item) => item.vocabularyId), startedAt })
    setResult(session)
  }

  if (result) {
    const wrongWords = result.wrongVocabularyIds.map((id) => vocabularyById.get(id)).filter((item) => item != null)
    const rate = result.questionCount ? Math.round(result.correctCount / result.questionCount * 100) : 0
    return <section className="activity-shell result-summary"><span className="result-medal" aria-hidden="true">{rate >= 80 ? '🏆' : '🌱'}</span><p className="eyebrow">測驗完成</p><h1>{rate >= 80 ? '記得很清楚！' : '每次練習都會進步'}</h1><p className="result-score">{result.correctCount}/{result.questionCount}</p><p>正確率 {rate}% · 提示 {result.hintCount ?? 0} 次 · 花費 {result.durationSeconds} 秒</p><div className="skill-result-grid">{Object.entries(result.skillScores ?? {}).map(([skill, score]) => <span key={skill}><strong>{score}%</strong><small>{skill}</small></span>)}</div>{wrongWords.length ? <div className="wrong-list"><h2>再練習這些單字</h2>{wrongWords.map((word) => <article key={word.id}><span>{word.visual.value}</span><div><strong>{word.word}</strong><small>{word.zhTW}</small></div><SpeakButton text={word.word} sourceType="answerFeedback" compact/></article>)}</div> : <p className="success-message">✓ 這次全部答對！</p>}<div className="form-actions">{wrongWords.length ? <button type="button" className="secondary-button" onClick={() => onReviewMistakes(wrongWords.map((word) => word.id))}>立即複習錯題</button> : null}<button type="button" className="primary-button" onClick={onClose}>回測驗選單</button></div></section>
  }

  const target = vocabularyById.get(question.vocabularyId)!
  return <section className="activity-shell"><div className="activity-top"><button type="button" className="icon-button" onClick={onClose} aria-label="離開測驗">×</button><div className="step-line"><span style={{ width: `${(index + 1) / questions.length * 100}%` }}/></div><span>{index + 1}/{questions.length}</span></div><p className="eyebrow">{sourceLabel} · {question.type}</p><QuizQuestionView key={question.id} question={question} disabled={feedback !== undefined} onAnswer={answer}/>{feedback !== undefined ? <div className={feedback ? 'feedback correct' : 'feedback gentle'} role="status"><strong>{feedback ? '✓ Great job!' : '再試一次也會進步'}</strong><span className="answer-explanation"><b>Correct answer: {target.word}</b><br/>{target.contextMeaningZhTw}</span><span>{target.examples[0].text}<br/><small>{target.examples[0].zhTW}</small></span><SpeakButton text={target.word} label="播放正確答案" sourceType="answerFeedback" compact/><button type="button" className="primary-button" onClick={() => void next()}>{index + 1 < questions.length ? '下一題' : '查看結果'}</button></div> : null}</section>
}

export function QuizPage() {
  const { activeProfile, progress, sessions } = useQuest()
  const [count, setCount] = useState(5)
  const [source, setSource] = useState<Source>('grade')
  const [themeId, setThemeId] = useState('food')
  const [runningPool, setRunningPool] = useState<VocabularyItem[]>()
  const pool = useMemo(() => {
    if (!activeProfile) return []
    let candidates: VocabularyItem[]
    if (source === 'theme') candidates = vocabulary.filter((item) => item.themeId === themeId)
    else if (source === 'mistakes') {
      const ids = new Set(progress.filter((item) => item.wrongCount > 0 || (item.hintCount ?? 0) > 1).map((item) => item.vocabularyId))
      candidates = vocabulary.filter((item) => ids.has(item.id))
    } else if (source === 'week') {
      const threshold = Date.now() - 7 * 86400000
      const ids = new Set(sessions.filter((session) => new Date(session.completedAt).getTime() >= threshold).flatMap((session) => session.vocabularyIds))
      candidates = vocabulary.filter((item) => ids.has(item.id))
    } else candidates = vocabularyForGrade(activeProfile.grade)
    return personalizedPool(candidates, progress, count)
  }, [activeProfile, progress, sessions, source, themeId, count])

  if (runningPool) return <QuizRunner pool={runningPool} count={Math.min(count, Math.max(5, runningPool.length))} sourceLabel={source === 'theme' ? themes.find((theme) => theme.id === themeId)?.titleZhTW ?? '自選主題' : '英文測驗'} onClose={() => setRunningPool(undefined)} onReviewMistakes={() => { setRunningPool(undefined); window.location.hash = '/review' }}/>

  return <div className="page quiz-menu"><header className="page-header"><p className="eyebrow">English first · No countdown pressure</p><h1>選擇測驗方式</h1><p>每份測驗混合圖片、聽力、配對、句子、分類與生活對話；不會連續超過兩題相同題型。</p></header><section><h2>題目數量</h2><div className="segmented">{[{ value: 5, label: '快速 5 題' }, { value: 10, label: '標準 10 題' }, { value: 20, label: '挑戰 20 題' }].map((item) => <button key={item.value} type="button" className={count === item.value ? 'active' : ''} onClick={() => setCount(item.value)}>{item.label}</button>)}</div></section><section><h2>出題範圍</h2><div className="source-grid"><button type="button" className={source === 'grade' ? 'selected' : ''} onClick={() => setSource('grade')}><span>🎒</span><strong>目前年級</strong><small>依表現調整題目</small></button><button type="button" className={source === 'theme' ? 'selected' : ''} onClick={() => setSource('theme')}><span>🎨</span><strong>自選主題</strong><small>專心練一個主題</small></button><button type="button" className={source === 'mistakes' ? 'selected' : ''} onClick={() => setSource('mistakes')}><span>📝</span><strong>錯題與提示字</strong><small>{progress.filter((item) => item.wrongCount > 0 || (item.hintCount ?? 0) > 1).length} 個單字</small></button><button type="button" className={source === 'week' ? 'selected' : ''} onClick={() => setSource('week')}><span>📅</span><strong>本週學過</strong><small>最近 7 天內容</small></button></div>{source === 'theme' ? <label className="field">選擇主題<select value={themeId} onChange={(event) => setThemeId(event.target.value)}>{themes.map((theme) => <option key={theme.id} value={theme.id}>{theme.icon} {theme.titleZhTW} {theme.titleEn}</option>)}</select></label> : null}</section>{pool.length < 4 ? <p className="empty-message" role="status">這個範圍目前不足 4 個單字，先完成一課或選擇其他範圍。</p> : <p className="pool-note">可出題單字：{pool.length} 個 · 目前引擎支援 15 種正式題型</p>}<button type="button" className="primary-button wide start-quiz" disabled={pool.length < 4} onClick={() => setRunningPool(pool)}>開始 {count} 題測驗</button></div>
}
