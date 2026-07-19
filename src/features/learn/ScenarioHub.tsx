import { useMemo, useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import { DialoguePlaybackControls } from '../../components/DialoguePlaybackControls'
import { QCharacter } from '../../components/QCharacter'
import { SpeechRateControl } from '../../components/SpeechRateControl'
import { SpeakButton } from '../../components/SpeakButton'
import { dialogueScenarios } from '../../data/scenarios'
import { vocabularyById } from '../../data/vocabulary'
import { shouldShowTranslation } from '../../lib/translation'
import type { AnswerRecord, DialogueScenario, LearningSession, ScenarioChoice } from '../../types'

function shuffledChoices(choices: ScenarioChoice[], seed: string): ScenarioChoice[] {
  const offset = [...seed].reduce((sum, character) => sum + character.charCodeAt(0), 0) % choices.length
  return [...choices.slice(offset), ...choices.slice(0, offset)]
}

function ScenarioRunner({ scenario, onClose }: { scenario: DialogueScenario; onClose: () => void }) {
  const { activeProfile, completeActivity } = useQuest()
  const mode = activeProfile?.translationDisplayMode ?? 'english-then-chinese'
  const [stepId, setStepId] = useState(scenario.startStepId)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [hintCount, setHintCount] = useState(0)
  const [translationVisible, setTranslationVisible] = useState(mode === 'bilingual')
  const [attempted, setAttempted] = useState(false)
  const [feedback, setFeedback] = useState<{ choice: ScenarioChoice; nextStepId?: string }>()
  const [startedAt] = useState(() => new Date().toISOString())
  const [stepStartedAt, setStepStartedAt] = useState(() => Date.now())
  const [result, setResult] = useState<LearningSession>()
  const step = scenario.dialogueSteps.find((item) => item.id === stepId) ?? scenario.dialogueSteps[0]
  const choices = useMemo(() => shuffledChoices(step.choices, step.id), [step])
  const fullAudioLines = scenario.dialogueSteps.flatMap((item) => [item.textEn, item.choices.find((choice) => choice.correct)?.textEn ?? ''])
  const showChinese = shouldShowTranslation(mode, translationVisible, Boolean(feedback))
  const correctChoice = step.choices.find((choice) => choice.correct) ?? step.choices[0]
  const feedbackAnswer = feedback?.choice.correct ? feedback.choice : correctChoice

  const revealTranslation = () => {
    if (!translationVisible) setHintCount((count) => count + 1)
    setTranslationVisible(true)
  }
  const choose = (choice: ScenarioChoice) => {
    if (feedback?.choice.correct) return
    if (!choice.correct) { setAttempted(true); setFeedback({ choice }); return }
    const vocabularyId = scenario.vocabularyIds[Math.min(answers.length, scenario.vocabularyIds.length - 1)]
    const answer: AnswerRecord = {
      vocabularyId, correct: true, firstTry: !attempted, hintsUsed: hintCount,
      responseMs: Date.now() - stepStartedAt, questionType: 'dialogue-choice', skillArea: 'dialogue',
    }
    setAnswers((current) => [...current, answer])
    setFeedback({ choice, nextStepId: choice.nextStepId })
  }
  const continueDialogue = async () => {
    if (!feedback?.choice.correct) return
    if (feedback.nextStepId) {
      setStepId(feedback.nextStepId); setFeedback(undefined); setAttempted(false); setHintCount(0)
      setTranslationVisible(mode === 'bilingual'); setStepStartedAt(Date.now()); return
    }
    setResult(await completeActivity({ mode: '情境', themeId: scenario.location, scenarioId: scenario.scenarioId, answers, vocabularyIds: scenario.vocabularyIds, startedAt }))
  }

  if (result) {
    const retrySentences = answers.filter((answer) => answer.firstTry === false || (answer.hintsUsed ?? 0) > 0)
    return <section className="scenario-runner result-summary"><span className="result-medal" aria-hidden="true">🎭</span><p className="eyebrow">情境完成</p><h1>{scenario.title}</h1><p className="result-score">{result.correctCount}/{result.questionCount}</p><p>使用提示 {result.hintCount ?? 0} 次 · 情境理解 {result.skillScores?.dialogue ?? 0}% · 獲得 {result.stars} 顆星</p>
      <div className="scenario-summary"><h2>本次學到的單字</h2><div className="learned-chips">{scenario.vocabularyIds.map((id) => { const word = vocabularyById.get(id); return word ? <span key={id}>{word.visual.value} {word.word}・{word.contextMeaningZhTw}</span> : null })}</div><h2>實用句型</h2><ul>{scenario.usefulPatterns.map((pattern) => <li key={pattern}>{pattern}</li>)}</ul>{retrySentences.length ? <p>有 {retrySentences.length} 句可以再次練習。</p> : <p className="success-message">全部都是第一次就選對！</p>}</div>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => { setStepId(scenario.startStepId); setAnswers([]); setResult(undefined); setFeedback(undefined); setAttempted(false); setTranslationVisible(mode === 'bilingual') }}>再玩一次</button><button type="button" className="primary-button" onClick={onClose}>回情境清單</button></div>
    </section>
  }

  return <section className="scenario-runner" aria-labelledby="scenario-title"><div className="activity-top"><button type="button" className="icon-button" onClick={onClose} aria-label="離開情境">×</button><div className="step-line"><span style={{ width: `${(scenario.dialogueSteps.findIndex((item) => item.id === step.id) + 1) / scenario.dialogueSteps.length * 100}%` }}/></div><span>{scenario.dialogueSteps.findIndex((item) => item.id === step.id) + 1}/{scenario.dialogueSteps.length}</span></div>
    <SpeechRateControl label="對話語速"/>
    <div className="scenario-stage" style={{ backgroundImage: `linear-gradient(rgb(255 255 255 / 24%), rgb(255 255 255 / 75%)), url(${import.meta.env.BASE_URL}${scenario.backgroundAsset})` }}><QCharacter id={step.speakerId} mood={feedback ? (feedback.choice.correct ? 'correct' : 'retry') : step.emotion}/><div className="dialogue-bubble"><p className="eyebrow">{scenario.location}</p><h1 id="scenario-title">{scenario.title}</h1><strong className="speaker-name">{step.speakerId}</strong><p className="dialogue-line">{step.textEn}</p>{showChinese ? <p className="dialogue-zh">{step.textZhTw}</p> : null}<div className="audio-actions"><SpeakButton text={step.audioText} label="播放這一句" buttonText="播放" sourceType="dialogue"/><SpeakButton text={step.audioText} label="再聽一次這一句" buttonText="再聽一次" sourceType="dialogue"/></div><DialoguePlaybackControls lines={fullAudioLines}/></div></div>
    <div className="scenario-choices" aria-label="Choose the best answer">{choices.map((choice) => <div className="scenario-choice-row" key={choice.id}><button type="button" disabled={feedback?.choice.correct} onClick={() => choose(choice)}><strong>{choice.textEn}</strong>{showChinese ? <small>{choice.textZhTw}</small> : null}</button><SpeakButton text={choice.textEn} label="播放回答" sourceType="dialogueChoice" compact/></div>)}</div>
    {mode === 'english-then-chinese' && !translationVisible ? <button type="button" className="gentle-button hint-button" onClick={revealTranslation}>顯示中文</button> : null}
    <button type="button" className="gentle-button hint-button" onClick={() => { setHintCount((count) => count + 1); setAttempted(true) }}>需要提示</button>
    {hintCount > 0 ? <div className="hint-panel" role="status"><strong>Hint</strong><p>{step.optionalHint}</p><p>{step.optionalHintZhTw}</p></div> : null}
    {feedback ? <div className={feedback.choice.correct ? 'feedback correct' : 'feedback gentle'} role="status"><strong>{feedback.choice.correct ? '✓ Nice answer!' : '再試一次'}</strong><span>{feedback.choice.feedbackEn}</span><span>{feedback.choice.feedbackZhTw}</span><p><b>正確答案：{feedbackAnswer.textEn}</b><br/>{feedbackAnswer.textZhTw}</p><SpeakButton text={feedbackAnswer.textEn} label="播放回答講解" sourceType="answerFeedback" compact/>{feedback.choice.correct ? <button type="button" className="primary-button" onClick={() => void continueDialogue()}>{feedback.nextStepId ? '繼續對話' : '完成情境'}</button> : null}</div> : null}
  </section>
}

export function ScenarioHub() {
  const [selected, setSelected] = useState<DialogueScenario>()
  if (selected) return <ScenarioRunner scenario={selected} onClose={() => setSelected(undefined)}/>
  return <section className="scenario-hub"><header className="page-header"><p className="eyebrow">Talk with friends</p><h1>情境對話任務</h1><p>跟 English Quest 原創 Q 版角色完成生活英文。每句都有繁體中文、重播與可調語速。</p></header><div className="scenario-grid">{dialogueScenarios.map((scenario) => <button key={scenario.scenarioId} type="button" className="scenario-card" onClick={() => setSelected(scenario)}><QCharacter id={scenario.characters[0]} size="small"/><span><strong>{scenario.title}</strong><small>{scenario.location} · Level {scenario.difficulty}</small><em>{scenario.learningGoals.join(' · ')}</em></span></button>)}</div></section>
}
