import { useMemo, useRef, useState } from 'react'
import { alphabetLetters } from '../../data/alphabet'
import { LearningVisual } from '../../components/LearningVisual'
import { SpeakButton } from '../../components/SpeakButton'
import type { AlphabetActivityType } from '../../types'
import type { ModulePracticeInput } from '../../lib/db'

const activities: { id: AlphabetActivityType; title: string; description: string; icon: string }[] = [
  { id: 'uppercase-lowercase', title: '大寫配小寫', description: '把大寫字母和正確的小寫字母配在一起', icon: 'Aa' },
  { id: 'listen-letter', title: '聽名稱選字母', description: '先聽聲音，再找出正確字母', icon: '🔊' },
  { id: 'letter-picture', title: '看字母選圖片', description: '找出以這個字母開頭的生活單字', icon: '🖼️' },
  { id: 'find-letter', title: '找出指定字母', description: '從一群字母中找到目標', icon: '🔎' },
  { id: 'letter-order', title: '字母順序', description: '找出字母列中缺少的一個', icon: 'A→Z' },
  { id: 'tracing', title: '字母描寫', description: '用手指或滑鼠沿著字母練習', icon: '✍️' },
]

function choicesFor(index: number) {
  return [0, 5, 11, 18].map((offset) => alphabetLetters[(index + offset) % alphabetLetters.length])
}

function TracingBoard({ letterId, onFinish }: { letterId: string; onFinish: (input: ModulePracticeInput) => Promise<void> }) {
  const letter = alphabetLetters.find((item) => item.id === letterId) ?? alphabetLetters[0]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const points = useRef(0)
  const startedAt = useRef(Date.now())
  const [hasDrawn, setHasDrawn] = useState(false)
  const [caseMode, setCaseMode] = useState<'uppercase' | 'lowercase'>('uppercase')
  const [saving, setSaving] = useState(false)

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height }
  }
  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const position = point(event)
    if (!canvas || !position) return
    drawing.current = true
    canvas.setPointerCapture(event.pointerId)
    const context = canvas.getContext('2d')
    context?.beginPath()
    context?.moveTo(position.x, position.y)
  }
  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const canvas = canvasRef.current
    const position = point(event)
    if (!canvas || !position) return
    const context = canvas.getContext('2d')
    if (!context) return
    context.lineWidth = 12
    context.lineCap = 'round'
    context.strokeStyle = '#176b63'
    context.lineTo(position.x, position.y)
    context.stroke()
    points.current += 1
    if (points.current > 8) setHasDrawn(true)
  }
  const stop = () => { drawing.current = false }
  const clear = () => {
    const canvas = canvasRef.current
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    points.current = 0
    setHasDrawn(false)
  }
  const finish = async () => {
    setSaving(true)
    await onFinish({ module: 'alphabet', activityType: 'tracing', itemIds: [letter.id], correctCount: 1, questionCount: 1, durationSeconds: (Date.now() - startedAt.current) / 1000 })
    setSaving(false)
  }
  const display = caseMode === 'uppercase' ? letter.uppercase : letter.lowercase
  return <section className="practice-card tracing-practice" aria-labelledby="tracing-title">
    <h2 id="tracing-title">描寫 {display}</h2>
    <div className="case-switch" aria-label="選擇大小寫">
      <button type="button" aria-pressed={caseMode === 'uppercase'} onClick={() => { setCaseMode('uppercase'); clear() }}>大寫 {letter.uppercase}</button>
      <button type="button" aria-pressed={caseMode === 'lowercase'} onClick={() => { setCaseMode('lowercase'); clear() }}>小寫 {letter.lowercase}</button>
    </div>
    <div className="trace-board">
      <span aria-hidden="true">{display}</span>
      <canvas ref={canvasRef} width="600" height="420" aria-label={`描寫字母 ${display} 的畫布`} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
    </div>
    <p>{letter.strokeGuide.join('；')}。畫出一條完整的線後即可完成。</p>
    <div className="module-actions"><button type="button" className="secondary-button" onClick={clear}>清除重畫</button><button type="button" className="primary-button" disabled={!hasDrawn || saving} onClick={() => void finish()}>{saving ? '儲存中…' : '完成描寫'}</button></div>
  </section>
}

export function AlphabetPractice({ initialLetterId, onFinish, onBack }: { initialLetterId: string; onFinish: (input: ModulePracticeInput) => Promise<void>; onBack: () => void }) {
  const [activity, setActivity] = useState<AlphabetActivityType>()
  const [questionIndex, setQuestionIndex] = useState(0)
  const [feedback, setFeedback] = useState<string>()
  const [correctCount, setCorrectCount] = useState(0)
  const startedAt = useRef(Date.now())
  const baseIndex = Math.max(0, alphabetLetters.findIndex((letter) => letter.id === initialLetterId))
  const letter = alphabetLetters[(baseIndex + questionIndex * 3) % alphabetLetters.length]
  const choices = useMemo(() => choicesFor(letter.lessonOrder - 1).sort(() => .5 - Math.random()), [letter])
  const [complete, setComplete] = useState(false)

  if (!activity) return <section className="module-section" aria-labelledby="alphabet-practice-title">
    <div className="module-title-row"><button type="button" className="secondary-button" onClick={onBack}>返回字母</button><div><h2 id="alphabet-practice-title">字母短練習</h2><p>每次三題，答錯可以再試。</p></div></div>
    <div className="activity-grid">{activities.map((item) => <button key={item.id} type="button" onClick={() => { startedAt.current = Date.now(); setActivity(item.id) }}><span aria-hidden="true">{item.icon}</span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
  </section>

  if (activity === 'tracing') return <div><button type="button" className="secondary-button" onClick={() => setActivity(undefined)}>返回練習選單</button><TracingBoard letterId={initialLetterId} onFinish={async (input) => { await onFinish(input); setComplete(true) }}/>{complete ? <p className="success-message" role="status">描寫已儲存！你正在一步一步熟悉字母。</p> : null}</div>

  const title = activities.find((item) => item.id === activity)?.title
  const answer = activity === 'uppercase-lowercase' ? letter.lowercase : activity === 'letter-picture' ? letter.examples[0].id : letter.id
  const select = async (value: string) => {
    if (value !== answer) { setFeedback('再看一次，你可以慢慢找。'); return }
    const nextCorrect = correctCount + 1
    setCorrectCount(nextCorrect)
    setFeedback('答對了！你找到正確答案。')
    if (questionIndex === 2) {
      await onFinish({ module: 'alphabet', activityType: activity, itemIds: [letter.id], correctCount: nextCorrect, questionCount: 3, durationSeconds: (Date.now() - startedAt.current) / 1000 })
      setComplete(true)
      return
    }
    setTimeout(() => { setQuestionIndex((value) => value + 1); setFeedback(undefined) }, 450)
  }

  if (complete) return <section className="result-summary practice-card"><span className="result-medal" aria-hidden="true">🌟</span><h2>{title}完成！</h2><p className="result-score">{correctCount}/3</p><p>紀錄已保存在這台裝置。</p><button type="button" className="primary-button" onClick={onBack}>回到字母學習</button></section>

  return <section className="practice-card" aria-labelledby="alphabet-question-title">
    <div className="activity-top"><button type="button" className="icon-button" onClick={() => setActivity(undefined)} aria-label="返回練習選單">←</button><div className="mini-track" aria-label={`第 ${questionIndex + 1} 題，共 3 題`}><span style={{ width: `${questionIndex / 3 * 100}%` }} /></div><strong>{questionIndex + 1}/3</strong></div>
    <p className="eyebrow">{title}</p>
    <h2 id="alphabet-question-title">
      {activity === 'uppercase-lowercase' ? `哪個小寫字母和 ${letter.uppercase} 配對？` :
        activity === 'listen-letter' ? '先聽字母名稱，再選答案' :
        activity === 'letter-picture' ? `哪張圖片的單字以 ${letter.uppercase} 開頭？` :
        activity === 'find-letter' ? `找出字母 ${questionIndex % 2 ? letter.lowercase : letter.uppercase}` :
        `${letter.uppercase} 的下一個字母是哪一個？`}
    </h2>
    {activity === 'listen-letter' ? <SpeakButton text={letter.letterNameAudioText} label="播放字母名稱" buttonText="播放字母名稱" sourceType="listeningQuestion"/> : null}
    {activity === 'letter-order' ? <p className="letter-sequence" aria-label="字母順序提示">{letter.uppercase} → ?</p> : null}
    <div className="module-choice-grid">
      {activity === 'letter-picture' ? choices.map((choice) => <button key={choice.id} type="button" onClick={() => void select(choice.examples[0].id)}><LearningVisual asset={choice.examples[0].imageAsset} size="small"/><strong>{choice.examples[0].word}</strong></button>) :
        choices.map((choice) => <button key={choice.id} type="button" onClick={() => void select(activity === 'uppercase-lowercase' ? choice.lowercase : choice.id)}><strong>{activity === 'uppercase-lowercase' ? choice.lowercase : activity === 'find-letter' && questionIndex % 2 ? choice.lowercase : choice.uppercase}</strong></button>)}
    </div>
    {feedback ? <p className={feedback.startsWith('答對') ? 'success-message' : 'gentle-feedback'} role="status">{feedback}</p> : null}
  </section>
}
