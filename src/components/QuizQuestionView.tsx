import { useMemo, useRef, useState } from 'react'
import { useQuest } from '../app/QuestContext'
import type { QuizQuestion, QuizType, VocabularyItem } from '../types'
import { vocabularyById } from '../data/vocabulary'
import { isCorrectQuizAnswer } from '../lib/quiz'
import { SpeechRateControl } from './SpeechRateControl'
import { SpeakButton } from './SpeakButton'

export interface QuizAnswerDetails {
  firstTry: boolean
  hintsUsed: number
  responseMs: number
  questionType: QuizType
  skillArea: QuizQuestion['skillArea']
  speechRate: import('../types').SpeechRate
  playCount: number
  replayCount: number
  changedRateDuringQuestion: boolean
}

function optionLabel(type: QuizQuestion['type'], item: VocabularyItem, showChinese: boolean) {
  const pictureType = type === 'word-image' || type === 'listen-image' || type === 'listen-scene' || type === 'scene-command' || type === 'matching'
  return pictureType
    ? <><span className="choice-visual" role="img" aria-label={item.visual.alt}>{item.visual.value}</span>{showChinese ? <small>{item.zhTW}</small> : null}</>
    : <><strong>{item.word}</strong>{showChinese ? <small>{item.zhTW}</small> : null}</>
}

export function QuizQuestionView({
  question,
  disabled = false,
  onAnswer,
  onHint,
}: {
  question: QuizQuestion
  disabled?: boolean
  onAnswer: (correct: boolean, details?: QuizAnswerDetails) => void
  onHint?: () => void
}) {
  const { settings } = useQuest()
  const target = vocabularyById.get(question.vocabularyId)!
  const options = question.optionIds.map((id) => vocabularyById.get(id)).filter((item): item is VocabularyItem => Boolean(item))
  const [spelling, setSpelling] = useState('')
  const [orderedTokens, setOrderedTokens] = useState<string[]>([])
  const [hintLevel, setHintLevel] = useState(settings.learningSupportMode === 'beginner' ? 1 : 0)
  const [playCount, setPlayCount] = useState(0)
  const [changedRateDuringQuestion, setChangedRateDuringQuestion] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const startedAt = useRef(Date.now())
  const letters = useMemo(() => target.word.toUpperCase().split('').sort((a, b) => a.localeCompare(b)), [target.word])
  const showChinese = hintLevel >= 2

  const answer = (correct: boolean) => {
    onAnswer(correct, {
      firstTry: !attempted,
      hintsUsed: hintLevel,
      responseMs: Date.now() - startedAt.current,
      questionType: question.type,
      skillArea: question.skillArea,
      speechRate: settings.speechRate,
      playCount,
      replayCount: Math.max(0, playCount - 1),
      changedRateDuringQuestion,
    })
    if (!correct) setAttempted(true)
  }
  const requestHint = () => {
    setHintLevel((level) => Math.min(5, level + 1))
    onHint?.()
  }

  const hints = [
    <p key="first">First letter: <strong>{target.word.charAt(0).toUpperCase()}</strong></p>,
    <p key="zh">中文提示：{target.zhTW}</p>,
    <p key="image"><span role="img" aria-label={target.visual.alt}>{target.visual.value}</span> Look at the picture.</p>,
    <p key="slow"><SpeakButton text={question.audioText ?? target.word} label="播放語音提示" buttonText="播放語音提示" sourceType="listeningQuestion"/></p>,
    <p key="example">Example: {target.examples[0].text}</p>,
  ]

  const hintControls = <><button type="button" className="gentle-button hint-button" disabled={disabled || hintLevel >= hints.length} onClick={requestHint}>需要提示</button>{hintLevel > 0 ? <div className="hint-panel" role="status">{hints.slice(0, hintLevel)}</div> : null}</>

  if (question.type === 'spelling') return <div className="quiz-question spelling-board"><p className="question-prompt">{question.prompt}</p><div className="spelling-answer" aria-live="polite">{spelling || '＿'.repeat(target.word.length)}</div><div className="letter-bank" aria-label="字母積木">{letters.map((letter, index) => <button key={`${letter}-${index}`} type="button" disabled={disabled} onClick={() => setSpelling((value) => value + letter)}>{letter}</button>)}</div><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setSpelling('')}>重排</button><button type="button" className="primary-button" disabled={disabled || spelling.length !== target.word.length} onClick={() => answer(spelling.toLowerCase() === target.word.toLowerCase())}>檢查答案</button></div>{hintControls}</div>

  if (question.type === 'drag-scene') return <div className="quiz-question drag-board"><p className="question-prompt">{question.prompt}</p><div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); answer(event.dataTransfer.getData('text/plain') === target.id) }} aria-label="冒險背包放置區">🎒<span>Drag here, or tap an answer.</span></div><div className="drag-options">{options.map((item) => <button key={item.id} type="button" draggable={!disabled} disabled={disabled} onDragStart={(event) => event.dataTransfer.setData('text/plain', item.id)} onClick={() => answer(item.id === target.id)}>{item.word}</button>)}</div>{hintControls}</div>

  if (question.type === 'sentence-order') {
    const remaining = [...(question.tokens ?? [])]
    for (const chosen of orderedTokens) remaining.splice(remaining.indexOf(chosen), 1)
    return <div className="quiz-question sentence-order"><p className="question-prompt">{question.prompt}</p><div className="sentence-answer" aria-live="polite">{orderedTokens.join(' ') || 'Tap the words to build the sentence.'}</div><div className="token-bank">{remaining.map((token, index) => <button key={`${token}-${index}`} type="button" disabled={disabled} onClick={() => setOrderedTokens((tokens) => [...tokens, token])}>{token}</button>)}</div><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setOrderedTokens([])}>重排</button><button type="button" className="primary-button" disabled={disabled || orderedTokens.length !== question.correctTokens?.length} onClick={() => answer(isCorrectQuizAnswer(question, orderedTokens))}>檢查答案</button></div>{hintControls}</div>
  }

  if (question.type === 'misplaced-word') return <div className="quiz-question"><p className="question-prompt">{question.prompt}</p><div className="token-bank misplaced-words">{question.tokens?.map((token, index) => <button key={`${token}-${index}`} type="button" disabled={disabled} onClick={() => answer(isCorrectQuizAnswer(question, String(index)))}>{token}</button>)}</div>{hintControls}</div>

  if (question.type === 'classify') return <div className="quiz-question"><p className="question-prompt">{question.prompt}</p><strong className="focus-word">{target.word}</strong><div className="quiz-choices">{question.categories?.map((category) => <button key={category} type="button" className="quiz-choice" disabled={disabled} onClick={() => answer(isCorrectQuizAnswer(question, category))}>{category}</button>)}</div>{hintControls}</div>

  if (question.textChoices) return <div className="quiz-question"><p className="question-prompt">{question.prompt}</p>{question.type === 'image-sentence' || question.type === 'image-true-false' ? <span className="quiz-main-visual" role="img" aria-label={target.visual.alt}>{target.visual.value}</span> : null}<div className="quiz-choices text-choices">{question.textChoices.map((choice) => <button key={choice.id} type="button" className="quiz-choice" disabled={disabled} onClick={() => answer(isCorrectQuizAnswer(question, choice.id))}><strong>{choice.text}</strong>{choice.audioText ? <span className="choice-audio" aria-hidden="true">🔊</span> : null}</button>)}</div>{hintControls}</div>

  const listening = question.type === 'listen-image' || question.type === 'listen-word' || question.type === 'listen-scene'
  return <div className="quiz-question"><p className="question-prompt">{question.prompt}</p>{question.type === 'image-word' || question.type === 'matching' ? <span className="quiz-main-visual" role="img" aria-label={target.visual.alt}>{target.visual.value}</span> : null}{listening ? <div className="listening-controls"><SpeechRateControl compact label="聽力語速" onRateChange={() => setChangedRateDuringQuestion(true)}/><SpeakButton text={question.audioText ?? target.word} label="重播聽力題" buttonText={playCount ? `再聽一次（已播放 ${playCount} 次）` : '播放題目'} sourceType="listeningQuestion" onPlay={() => setPlayCount((count) => count + 1)}/></div> : null}{question.type === 'sentence-fill' ? <SpeakButton text={target.exampleEn} label="播放完整例句" sourceType="example" compact/> : null}<div className="quiz-choices">{options.map((item) => <button key={item.id} type="button" className="quiz-choice" aria-label={question.type === 'word-image' || question.type === 'listen-image' || question.type === 'listen-scene' || question.type === 'scene-command' || question.type === 'matching' ? item.word : undefined} disabled={disabled} onClick={() => answer(item.id === target.id)}>{optionLabel(question.type, item, showChinese)}</button>)}</div>{hintControls}</div>
}
