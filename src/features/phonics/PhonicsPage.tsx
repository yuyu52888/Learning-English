import { useState } from 'react'
import type { AppPage } from '../../app/useHashNavigation'
import { useQuest } from '../../app/QuestContext'
import { LearningVisual } from '../../components/LearningVisual'
import { ProgressBar } from '../../components/ProgressBar'
import { SpeakButton } from '../../components/SpeakButton'
import { SpeechRateControl } from '../../components/SpeechRateControl'
import { KkPhoneticBadge, PronunciationPanel } from '../../components/PronunciationPanel'
import { SentencePlayer } from '../../components/SentencePlayer'
import { cvcWords, getPhonicsWord, phonicsLessonById, phonicsLessons, phonicsSoundById } from '../../data/phonics'
import type { ModulePracticeInput } from '../../lib/db'
import { PhonicsGames } from './PhonicsGames'

type View = 'overview' | 'lesson' | 'games' | 'cvc'

function CvcBlender({ onBack, onFinish }: { onBack: () => void; onFinish: (input: ModulePracticeInput) => Promise<void> }) {
  const [wordIndex, setWordIndex] = useState(0)
  const [step, setStep] = useState(0)
  const [message, setMessage] = useState<string>()
  const word = cvcWords[wordIndex]
  const startedAt = useState(() => Date.now())[0]
  const segmentText = [
    'The word ' + word.word + ' starts with letter ' + word.letters[0].toUpperCase() + '. Listen to the whole word: ' + word.word + '.',
    'The middle of ' + word.word + ' has the short ' + word.letters[1].toUpperCase() + ' sound. Listen: ' + word.word + '.',
    'The word ' + word.word + ' ends with letter ' + word.letters[2].toUpperCase() + '. Listen: ' + word.word + '.',
  ]
  const finish = async () => {
    await onFinish({ module: 'phonics', activityType: 'cvc-spell', itemIds: [word.id], correctCount: 1, questionCount: 1, durationSeconds: (Date.now() - startedAt) / 1000 })
    setMessage(word.word + ' 的拼讀練習已儲存！')
  }
  return <section className="module-section cvc-blender" aria-labelledby="cvc-title"><div className="module-title-row"><button type="button" className="secondary-button" onClick={onBack}>← Phonics 路線</button><div><p className="eyebrow">CVC {wordIndex + 1}/12</p><h1 id="cvc-title">三個字母合起來</h1></div></div>
    <div className="cvc-word-layout"><LearningVisual asset={word.imageAsset}/><div><div className="cvc-steps" aria-label={'拼讀步驟 ' + word.word}><button type="button" aria-pressed={step === 0} onClick={() => setStep(0)}>{word.letters.join(' → ')}</button><button type="button" aria-pressed={step === 1} onClick={() => setStep(1)}>{word.letters.join(' + ')}</button><button type="button" aria-pressed={step === 2} onClick={() => setStep(2)}>{word.word}</button></div><h2>{step === 0 ? '先看三個位置' : step === 1 ? '把三個聲音慢慢連起來' : word.word + ' · ' + word.meaningZhTw}</h2><p>{word.sentenceEn}<small>{word.sentenceZhTw}</small></p><PronunciationPanel title={word.word} pronunciation={word.pronunciation} audioText={word.word}/><SentencePlayer sentence={word.sentenceEn}/></div></div>
    <div className="segment-audio-grid">{segmentText.map((text, index) => <SpeakButton key={text} text={text} label={'播放第 ' + (index + 1) + ' 段拼讀說明'} buttonText={'聽第 ' + (index + 1) + ' 段'} sourceType="instruction"/>)}</div>
    <SpeakButton text={word.word} label="播放完整 CVC 單字" buttonText="播放／再聽完整單字" sourceType="vocabulary"/>
    <p className="privacy-note">目前使用 Web Speech API 播放發音說明與完整單字，不宣稱是精準獨立音素錄音；資料已保留 phonemeAudioPath 供未來加入本機真人錄音。</p>
    <SpeechRateControl label="CVC 拼讀語速"/>
    <div className="module-actions"><button type="button" className="secondary-button" disabled={wordIndex === 0} onClick={() => { setWordIndex((value) => value - 1); setStep(0); setMessage(undefined) }}>← 上一個</button><button type="button" className="primary-button" onClick={() => void finish()}>完成這個拼讀</button><button type="button" className="secondary-button" disabled={wordIndex === cvcWords.length - 1} onClick={() => { setWordIndex((value) => value + 1); setStep(0); setMessage(undefined) }}>下一個 →</button></div>{message ? <p className="success-message" role="status">{message}</p> : null}
  </section>
}

export function PhonicsPage({ navigate }: { navigate: (page: AppPage) => void }) {
  const { moduleProgress, completePhonicsLesson, recordModulePractice } = useQuest()
  const [view, setView] = useState<View>('overview')
  const [lessonId, setLessonId] = useState('names-and-sounds')
  const [message, setMessage] = useState<string>()
  const lesson = phonicsLessonById.get(lessonId) ?? phonicsLessons[0]
  const completed = new Set(moduleProgress.phonicsLessonsCompleted)
  const savePractice = async (input: ModulePracticeInput) => { await recordModulePractice(input); setMessage('自然發音練習紀錄已儲存。') }

  if (view === 'games') return <div className="page phonics-page"><PhonicsGames onBack={() => setView('overview')} onFinish={savePractice}/></div>
  if (view === 'cvc') return <div className="page phonics-page"><CvcBlender onBack={() => setView('overview')} onFinish={savePractice}/></div>

  if (view === 'lesson') {
    const sounds = lesson.soundIds.map((id) => phonicsSoundById.get(id)).filter((item) => item !== undefined)
    return <div className="page phonics-page"><div className="module-title-row"><button type="button" className="secondary-button" onClick={() => setView('overview')}>← Phonics 路線</button><div><p className="eyebrow">Stage {lesson.stage} · 約 {lesson.estimatedMinutes} 分鐘</p><h1>{lesson.titleZhTw}</h1><p>{lesson.titleEn}</p></div></div>
      <section className="module-section"><h2>這一課會學會</h2><ul className="goal-list">{lesson.learningGoals.map((goal) => <li key={goal}>{goal}</li>)}</ul></section>
      {lesson.stage === 1 ? <section className="module-section concept-compare"><article><strong>字母名稱</strong><span>用來叫出字母，例如 “the letter A”</span><SpeakButton text="The letter A." label="播放字母名稱示範" sourceType="instruction"/></article><article><strong>字母在單字中的聲音</strong><span>要從 apple、ant 等完整單字比較，不一定和名稱相同</span><SpeakButton text="The short A sound, as in apple and ant." label="播放單字聲音說明" sourceType="instruction"/></article></section> : null}
      <section className="sound-card-grid" aria-label="本課自然發音內容">{sounds.map((sound) => <article key={sound.id} className="sound-card"><p className="eyebrow">{sound.category}</p><h2>{sound.titleZhTw}</h2>{sound.kkSymbol ? <KkPhoneticBadge pronunciation={{ locale: 'en-US', kk: sound.kkSymbol, notesZhTw: sound.kkDescriptionZhTw }}/> : null}<p>{sound.explanationZhTw}</p><p className="mouth-tip">{sound.mouthTipZhTw}</p><SpeakButton text={sound.audioText} label="播放自然發音說明" buttonText="播放發音說明" sourceType="instruction"/><div className="sound-examples">{sound.exampleWordIds.slice(0, 3).map((wordText) => { const word = getPhonicsWord(wordText); return <div key={word.word}><LearningVisual asset={word.imageAsset} size="small"/><strong>{word.word}</strong><span>{word.meaningZhTw}</span><SpeakButton text={word.audioText} label="播放範例單字" compact sourceType="example"/></div> })}</div></article>)}</section>
      {lesson.stage === 5 ? <button type="button" className="gentle-button wide" onClick={() => setView('cvc')}>進入 12 個 CVC 逐步拼讀</button> : null}
      <section className="module-section"><SpeechRateControl label="本課所有語音速度"/></section>
      <div className="module-actions"><button type="button" className="gentle-button" onClick={() => setView('games')}>做互動練習</button><button type="button" className="primary-button" onClick={async () => { await completePhonicsLesson(lesson.id, lesson.soundIds); setMessage('第 ' + lesson.stage + ' 階段已完成並儲存！') }}>{completed.has(lesson.id) ? '本課已完成' : '完成本課'}</button></div>{message ? <p className="success-message" role="status">{message}</p> : null}
    </div>
  }

  const percent = moduleProgress.phonicsLessonsCompleted.length / phonicsLessons.length * 100
  return <div className="page phonics-page"><header className="module-page-header"><button type="button" className="secondary-button" onClick={() => navigate('home')}>← 回首頁</button><div className="module-mark phonics-mark" aria-hidden="true"><span>c</span><span>+</span><span>a</span><span>+</span><span>t</span></div><div><p className="eyebrow">自然發音 Phonics</p><h1>聽聲音、找單字、練習拼讀</h1><p>用完整單字和發音說明建立聲音感，不把字母名稱當成音素。</p></div></header>
    <section className="module-progress-card"><ProgressBar value={percent} label={'已完成 ' + moduleProgress.phonicsLessonsCompleted.length + '/6 階段'}/><button type="button" className="primary-button" onClick={() => { const next = phonicsLessons.find((item) => !completed.has(item.id)) ?? phonicsLessons[0]; setLessonId(next.id); setView('lesson') }}>繼續課程</button></section>
    <section className="module-section"><div className="section-heading"><h2>六階段學習路線</h2><span>由聲音概念到 CVC 拼讀</span></div><ol className="phonics-path">{phonicsLessons.map((item) => { const locked = item.prerequisites.some((id) => !completed.has(id)); return <li key={item.id} className={completed.has(item.id) ? 'completed' : ''}><button type="button" onClick={() => { setLessonId(item.id); setView('lesson'); setMessage(undefined) }}><span className="stage-number">{completed.has(item.id) ? '✓' : item.stage}</span><span><strong>{item.titleZhTw}</strong><small>{item.titleEn} · 約 {item.estimatedMinutes} 分鐘</small></span><span>{locked ? '建議先完成前一階段' : completed.has(item.id) ? '已完成' : '開始'}</span></button></li> })}</ol></section>
    <section className="phonics-quick-grid"><button type="button" onClick={() => setView('games')}><span aria-hidden="true">🎮</span><strong>七種互動遊戲</strong><small>聽音、分類、拼字與任務</small></button><button type="button" onClick={() => setView('cvc')}><span aria-hidden="true">🧱</span><strong>12 個 CVC 拼讀</strong><small>c → a → t，再合成 cat</small></button></section>
  </div>
}
