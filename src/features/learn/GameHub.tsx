import { useMemo, useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import { QuizQuestionView, type QuizAnswerDetails } from '../../components/QuizQuestionView'
import { SpeakButton } from '../../components/SpeakButton'
import { vocabulary } from '../../data/vocabulary'
import { createQuiz, shuffle } from '../../lib/quiz'
import { isSpeechSupported } from '../../lib/speech'
import type { AnswerRecord, LearningSession, QuizType, VocabularyItem } from '../../types'

interface GameDefinition {
  id: string
  title: string
  instruction: string
  goal: string
  icon: string
  type: QuizType | 'pair-board'
}

export const games: GameDefinition[] = [
  { id: 'object-hunt', title: '情境找物品', instruction: 'Find and tap the right object.', goal: '理解英文找物指令', icon: '🔎', type: 'scene-command' },
  { id: 'listen-picture', title: '聽聲音選圖片', instruction: 'Listen. Do not peek at Chinese.', goal: '建立聲音與圖片連結', icon: '🎧', type: 'listen-image' },
  { id: 'picture-match', title: '圖片配對', instruction: 'Match each word with its picture.', goal: '配對英文單字與圖像', icon: '🧩', type: 'pair-board' },
  { id: 'sentence-order', title: '句子排列', instruction: 'Put the words in order.', goal: '理解簡單英文語序', icon: '🧱', type: 'sentence-order' },
  { id: 'dialogue-response', title: '對話選句', instruction: 'Choose the most natural answer.', goal: '選擇生活化回應', icon: '💬', type: 'natural-response' },
  { id: 'quick-classify', title: '快速分類', instruction: 'Choose the correct life topic.', goal: '整理單字生活主題', icon: '🗂️', type: 'classify' },
  { id: 'listening-bingo', title: '聽力賓果', instruction: 'Listen and find three pictures.', goal: '快速辨認英文聲音', icon: '🎯', type: 'listen-image' },
  { id: 'sound-hunt', title: '聲音尋寶', instruction: 'Listen and find the matching life scene.', goal: '從短句辨認生活場景', icon: '🧭', type: 'listen-scene' },
  { id: 'role-mission', title: '角色任務', instruction: 'Choose the sentence that completes the job.', goal: '用英文完成生活任務', icon: '🎒', type: 'scene-sentence' },
  { id: 'picture-check', title: '看圖快判斷', instruction: 'Look and choose true or false.', goal: '核對圖片與英文句意', icon: '⚡', type: 'image-true-false' },
]

function gamePool(gameId: string): VocabularyItem[] {
  const theme = gameId === 'quick-classify' ? vocabulary : vocabulary.filter((item) => ['food', 'school-things', 'animals', 'furniture-appliances', 'clothes'].includes(item.themeId))
  return theme.length >= 20 ? theme : vocabulary.slice(0, 80)
}

function PairMatchBoard({ game, onClose }: { game: GameDefinition; onClose: () => void }) {
  const { completeActivity, settings } = useQuest()
  const [items] = useState(() => shuffle(gamePool(game.id), Math.random).slice(0, 4))
  const [selectedId, setSelectedId] = useState<string>()
  const [matched, setMatched] = useState<string[]>([])
  const [attempts, setAttempts] = useState<Record<string, number>>({})
  const [message, setMessage] = useState<string>()
  const [startedAt] = useState(() => new Date().toISOString())
  const [result, setResult] = useState<LearningSession>()
  const pictures = useMemo(() => shuffle(items, () => 0.37), [items])

  const choosePicture = async (id: string, wordId = selectedId) => {
    if (!wordId || matched.includes(id)) return
    const correct = wordId === id
    setAttempts((current) => ({ ...current, [wordId]: (current[wordId] ?? 0) + 1 }))
    if (!correct) { setMessage('再看看圖片，然後試一次。'); return }
    const nextMatched = [...matched, id]
    setMatched(nextMatched); setSelectedId(undefined); setMessage('Great match!')
    if (nextMatched.length === items.length) {
      const answers: AnswerRecord[] = items.map((item) => ({ vocabularyId: item.id, correct: true, firstTry: (attempts[item.id] ?? 0) === 0, hintsUsed: 0, questionType: 'matching', skillArea: 'image' }))
      setResult(await completeActivity({ mode: '遊戲', themeId: game.id, answers, vocabularyIds: items.map((item) => item.id), startedAt }))
    }
  }

  if (result) return <GameResult game={game} result={result} onReplay={() => { setMatched([]); setSelectedId(undefined); setResult(undefined); setAttempts({}) }} onClose={onClose}/>
  return <section className="activity-shell pair-game"><div className="activity-top"><button type="button" className="icon-button" onClick={onClose} aria-label="離開遊戲">×</button><div className="step-line"><span style={{ width: `${matched.length / items.length * 100}%` }}/></div><span>{matched.length}/{items.length}</span></div><p className="eyebrow">{game.goal}</p><h1>{game.title}</h1><p>{game.instruction}</p><div className="pair-board"><div className="pair-words" aria-label="英文單字卡">{items.map((item) => <div className="pair-word-row" key={item.id}><button type="button" aria-label={`配對單字 ${item.word}`} draggable={!matched.includes(item.id)} disabled={matched.includes(item.id)} className={selectedId === item.id ? 'selected' : ''} onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)} onClick={() => setSelectedId(item.id)}>{item.word}</button><SpeakButton text={item.word} compact/></div>)}</div><div className="pair-pictures" aria-label="圖片卡">{pictures.map((item) => <button key={item.id} type="button" aria-label={`圖片 ${item.word}`} disabled={matched.includes(item.id)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => void choosePicture(item.id, event.dataTransfer.getData('text/plain'))} onClick={() => void choosePicture(item.id)}><span role="img" aria-hidden="true">{item.visual.value}</span>{settings.learningSupportMode === 'bilingual' ? <small>{item.zhTW}</small> : null}</button>)}</div></div>{message ? <p className="feedback gentle" role="status">{message}</p> : null}<p className="privacy-note">手機可先點英文，再點圖片；桌面也支援拖曳。</p></section>
}

function GameResult({ game, result, onReplay, onClose }: { game: GameDefinition; result: LearningSession; onReplay: () => void; onClose: () => void }) {
  return <section className="activity-shell result-summary"><span className="result-medal" aria-hidden="true">🌟</span><p className="eyebrow">任務完成</p><h1>{game.title}</h1><p className="result-score">{result.correctCount}/{result.questionCount}</p><p>使用提示 {result.hintCount ?? 0} 次 · 花費 {result.durationSeconds} 秒</p><p className="success-message">You kept trying and finished the mission!</p><div className="form-actions"><button type="button" className="secondary-button" onClick={onReplay}>再玩一次</button><button type="button" className="primary-button" onClick={onClose}>回遊戲清單</button></div></section>
}

function MiniGameRunner({ game, onClose }: { game: GameDefinition; onClose: () => void }) {
  const { completeActivity } = useQuest()
  const pool = useMemo(() => gamePool(game.id), [game.id])
  const [questions, setQuestions] = useState(() => createQuiz(pool, 3, isSpeechSupported(), Math.random, [game.type as QuizType]))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [locked, setLocked] = useState(false)
  const [message, setMessage] = useState<string>()
  const [startedAt, setStartedAt] = useState(() => new Date().toISOString())
  const [result, setResult] = useState<LearningSession>()
  const question = questions[index]

  const answer = (correct: boolean, details?: QuizAnswerDetails) => {
    if (locked) return
    if (!correct) { setMessage('Good try. Use a hint or try another answer.'); return }
    setAnswers((current) => [...current, { vocabularyId: question.vocabularyId, correct: true, ...details }])
    setLocked(true); setMessage('✓ Great job!')
  }
  const next = async () => {
    if (!locked) return
    if (index + 1 < questions.length) { setIndex((value) => value + 1); setLocked(false); setMessage(undefined); return }
    setResult(await completeActivity({ mode: '遊戲', themeId: game.id, answers, vocabularyIds: questions.map((item) => item.vocabularyId), startedAt }))
  }
  const replay = () => {
    setQuestions(createQuiz(pool, 3, isSpeechSupported(), Math.random, [game.type as QuizType])); setIndex(0); setAnswers([]); setLocked(false); setMessage(undefined); setResult(undefined); setStartedAt(new Date().toISOString())
  }
  if (result) return <GameResult game={game} result={result} onReplay={replay} onClose={onClose}/>
  return <section className="activity-shell"><div className="activity-top"><button type="button" className="icon-button" onClick={onClose} aria-label="離開遊戲">×</button><div className="step-line"><span style={{ width: `${(index + 1) / questions.length * 100}%` }}/></div><span>{index + 1}/{questions.length}</span></div><p className="eyebrow">{game.goal}</p><h1>{game.title}</h1><QuizQuestionView key={question.id} question={question} disabled={locked} onAnswer={answer}/>{message ? <div className={locked ? 'feedback correct' : 'feedback gentle'} role="status"><strong>{message}</strong>{locked ? <button type="button" className="primary-button" onClick={() => void next()}>{index + 1 < questions.length ? '下一題' : '完成任務'}</button> : null}</div> : null}</section>
}

export function GameHub() {
  const [selected, setSelected] = useState<GameDefinition>()
  if (selected?.type === 'pair-board') return <PairMatchBoard game={selected} onClose={() => setSelected(undefined)}/>
  if (selected) return <MiniGameRunner game={selected} onClose={() => setSelected(undefined)}/>
  return <section className="game-hub"><header className="page-header"><p className="eyebrow">1–3 minute missions</p><h1>英文互動小遊戲</h1><p>每個遊戲都有學習目標、變化題目、溫和提示與可重玩獎勵。</p></header><div className="game-grid">{games.map((game) => <button key={game.id} type="button" className="game-card" onClick={() => setSelected(game)}><span aria-hidden="true">{game.icon}</span><strong>{game.title}</strong><small>{game.goal}</small><em>{game.instruction}</em></button>)}</div></section>
}
