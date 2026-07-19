import { useMemo, useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import { createQuiz } from '../../lib/quiz'
import { isSpeechSupported } from '../../lib/speech'
import type { AnswerRecord, LearningScene, LearningSession } from '../../types'
import { vocabularyById } from '../../data/vocabulary'
import { selectVocabularyExample } from '../../data/vocabulary/examples'
import { WordCard } from '../../components/WordCard'
import { QuizQuestionView, type QuizAnswerDetails } from '../../components/QuizQuestionView'
import { SpeakButton } from '../../components/SpeakButton'

export function LessonRunner({ scene, onClose }: { scene: LearningScene; onClose: () => void }) {
  const { completeActivity } = useQuest()
  const words = useMemo(() => scene.vocabularyIds.map((id) => vocabularyById.get(id)).filter((item) => item != null), [scene.vocabularyIds])
  const examples = useMemo(() => words.map((word) => selectVocabularyExample(word.examples)), [words])
  const questions = useMemo(() => createQuiz(words, 5, isSpeechSupported()), [words])
  const [stage, setStage] = useState<'intro' | 'practice' | 'result'>('intro')
  const [introIndex, setIntroIndex] = useState(0)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [feedback, setFeedback] = useState<{ correct: boolean; vocabularyId: string }>()
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [startedAt] = useState(() => new Date().toISOString())
  const [session, setSession] = useState<LearningSession>()

  const answer = (correct: boolean, details?: QuizAnswerDetails) => {
    if (feedback) return
    const question = questions[questionIndex]
    setAnswers((current) => [...current, { vocabularyId: question.vocabularyId, correct, ...details }])
    setFeedback({ correct, vocabularyId: question.vocabularyId })
    if (correct) setCombo((current) => { const next = current + 1; setMaxCombo((best) => Math.max(best, next)); return next })
    else setCombo(0)
  }

  const next = async () => {
    setFeedback(undefined)
    if (questionIndex + 1 < questions.length) { setQuestionIndex((index) => index + 1); return }
    setSession(await completeActivity({ mode: '課程', themeId: scene.regionId, answers, vocabularyIds: scene.vocabularyIds, startedAt }))
    setStage('result')
  }

  if (stage === 'intro') {
    const word = words[introIndex]
    return <section className="activity-shell" aria-labelledby="lesson-title"><div className="activity-top"><button type="button" className="icon-button" onClick={onClose} aria-label="離開課程">×</button><div className="step-line"><span style={{ width: `${(introIndex + 1) / words.length * 100}%` }}/></div><span>{introIndex + 1}/{words.length}</span></div><p className="eyebrow">Look · Listen · Understand</p><h1 id="lesson-title">認識新單字</h1><WordCard item={word} example={examples[introIndex]}/><button type="button" className="primary-button wide" onClick={() => { if (introIndex + 1 < words.length) setIntroIndex((index) => index + 1); else setStage('practice') }}>{introIndex + 1 < words.length ? '下一張單字卡' : '開始找一找'}</button></section>
  }

  if (stage === 'result' && session) return <section className="activity-shell result-summary"><span className="result-medal" aria-hidden="true">🏅</span><p className="eyebrow">課程完成</p><h1>你完成了 {scene.titleEn}！</h1><p className="result-score">{session.correctCount}/{session.questionCount}</p><div className="result-detail-grid"><span><strong>{session.durationSeconds}</strong><small>學習秒數</small></span><span><strong>{session.newWords}</strong><small>新學單字</small></span><span><strong>{session.reviewWords}</strong><small>複習單字</small></span><span><strong>{session.hintCount ?? 0}</strong><small>提示次數</small></span><span><strong>{session.skillScores?.listening ?? 0}%</strong><small>聽力表現</small></span><span><strong>{session.skillScores?.dialogue ?? 0}%</strong><small>情境理解</small></span><span><strong>{maxCombo}</strong><small>最佳 Combo</small></span><span><strong>{session.stars}</strong><small>獲得星星</small></span></div><div className="learned-chips">{words.map((word) => <span key={word.id}>{word.visual.value} {word.word}・{word.contextMeaningZhTw}</span>)}</div><p className="next-mission">下一個建議任務：到情境對話中使用今天的單字。</p><button type="button" className="primary-button wide" onClick={onClose}>回到冒險地圖</button></section>

  const question = questions[questionIndex]
  const target = feedback ? vocabularyById.get(feedback.vocabularyId) : undefined
  return <section className="activity-shell" aria-labelledby="practice-title"><div className="activity-top"><button type="button" className="icon-button" onClick={onClose} aria-label="離開課程">×</button><div className="step-line"><span style={{ width: `${(questionIndex + 1) / questions.length * 100}%` }}/></div><span>{questionIndex + 1}/{questions.length}</span></div><p className="eyebrow">Find · Match · Think · Use {combo ? `· Combo ${combo}` : ''}</p><h1 id="practice-title" className="sr-only">課程練習</h1><QuizQuestionView key={question.id} question={question} disabled={Boolean(feedback)} onAnswer={answer}/>{feedback && target ? <div className={feedback.correct ? 'feedback correct' : 'feedback gentle'} role="status"><strong>{feedback.correct ? '✓ Great job!' : '再試一次也會進步'}</strong><span><b>{target.word}</b>：{target.contextMeaningZhTw}</span><small>{target.examples[0].text}<br/>{target.examples[0].zhTW}</small><SpeakButton text={target.word} label="播放答案" sourceType="answerFeedback" compact/><button type="button" className="primary-button" onClick={() => void next()}>{questionIndex + 1 < questions.length ? '下一題' : '看小結算'}</button></div> : null}</section>
}
