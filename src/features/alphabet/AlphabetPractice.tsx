import { useRef, useState } from 'react'
import { alphabetById } from '../../data/alphabet'
import { LearningVisual } from '../../components/LearningVisual'
import { SpeakButton } from '../../components/SpeakButton'
import { evaluateAlphabetAnswer, generateAlphabetSession, scheduleRetryQuestion, type AlphabetPracticeResult, updateAlphabetWeakness } from '../../lib/AlphabetPracticeEngine'
import type { ModulePracticeInput } from '../../lib/db'

export function AlphabetPractice({ initialLetterId, onFinish, onBack }: { initialLetterId: string; onFinish: (input: ModulePracticeInput) => Promise<void>; onBack: () => void }) {
  const startedAt = useRef(Date.now())
  const [questions, setQuestions] = useState(() => generateAlphabetSession(initialLetterId))
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<AlphabetPracticeResult[]>([])
  const [, setWeakness] = useState<Record<string, number>>({})
  const [feedback, setFeedback] = useState<string>()
  const [complete, setComplete] = useState(false)
  const question = questions[index]
  const target = question ? alphabetById.get(question.targetLetterId) : undefined
  const answered = async (answer: string) => {
    if (!question) return
    const correct = evaluateAlphabetAnswer(question, answer)
    const result = { question, correct, selected: answer, firstTry: !question.retryOfQuestionId }
    setResults((value) => [...value, result])
    setWeakness((value) => updateAlphabetWeakness(value, result))
    setFeedback(correct ? '答對了！' : '先記住這一題，等等會再練習。')
    const next = correct ? questions : [...questions, scheduleRetryQuestion(question)]
    setQuestions(next)
    window.setTimeout(async () => {
      if (index + 1 < next.length && index + 1 < 7) { setIndex((value) => value + 1); setFeedback(undefined); return }
      const items = [...new Set([...results, result].map((item) => item.question.targetLetterId))]
      await onFinish({ module: 'alphabet', activityType: 'uppercase-lowercase', itemIds: items, correctCount: [...results, result].filter((item) => item.correct).length, questionCount: results.length + 1, durationSeconds: (Date.now() - startedAt.current) / 1000 })
      setComplete(true)
    }, 450)
  }
  if (complete) return <section className="result-summary practice-card" aria-labelledby="alphabet-practice-result"><h2 id="alphabet-practice-result">字母短練習完成！</h2><p className="result-score">{results.filter((item) => item.correct).length}/{results.length}</p><p>錯題已安排再練習，下一次會優先選入需要加強的字母。</p><button type="button" className="primary-button" onClick={onBack}>回到字母學習</button></section>
  if (!question || !target) return null
  return <section className="practice-card alphabet-practice-v2" aria-labelledby="alphabet-question-title">
    <div className="activity-top"><button type="button" className="icon-button" onClick={onBack} aria-label="離開字母短練習">×</button><div className="mini-track" aria-label={`第 ${index + 1} 題，共至少 5 題`}><span style={{ width: `${Math.min(100, (index + 1) / 5 * 100)}%` }} /></div><strong>{index + 1}/5</strong></div>
    <p className="eyebrow">字母短練習</p><h2 id="alphabet-question-title">{question.promptZhTw}</h2>
    {question.spokenPrompt ? <SpeakButton text={question.spokenPrompt} label="播放題目語音" buttonText="播放題目語音" sourceType="listeningQuestion"/> : null}
    {question.visualAssetIds?.length ? <LearningVisual asset={target.examples[0].imageAsset} /> : null}
    <div className="module-choice-grid">{question.options?.map((option) => <button key={option.id} type="button" disabled={Boolean(feedback)} onClick={() => void answered(option.id)} aria-label={`選擇 ${option.label}`}>{option.imageId ? <LearningVisual asset={(alphabetById.get(option.id) ?? target).examples[0].imageAsset} size="small"/> : null}<strong>{option.label}</strong></button>)}</div>
    {feedback ? <p className={feedback.startsWith('答對') ? 'success-message' : 'gentle-feedback'} role="status">{feedback}</p> : null}
  </section>
}