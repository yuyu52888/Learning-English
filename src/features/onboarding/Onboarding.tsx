import { useState } from 'react'
import { useQuest } from '../../app/QuestContext'
import type { Avatar } from '../../types'
import { vocabulary } from '../../data/vocabulary'
import { SpeakButton } from '../../components/SpeakButton'
import { StudentForm } from './StudentForm'

export function Onboarding() {
  const { finishOnboarding } = useQuest()
  const [step, setStep] = useState(0)
  const [student, setStudent] = useState<{ nickname: string; avatar: Avatar; grade: number }>()
  const [demoIndex, setDemoIndex] = useState(0)
  const demoWords = vocabulary.slice(0, 3)

  if (step === 0) return (
    <main className="onboarding-page">
      <header className="welcome-hero"><span className="brand-star" aria-hidden="true">★</span><p className="eyebrow">English Quest</p><h1>準備好探索英文了嗎？</h1><p>先建立一個只留在這台裝置的學生檔案。</p></header>
      <StudentForm submitLabel="下一步：測試發音" onSubmit={(input) => { setStudent(input); setStep(1) }} />
      <p className="privacy-note">🔒 不需要真實姓名，也不會把資料傳到網路。</p>
    </main>
  )

  if (step === 1) return (
    <main className="onboarding-page centered">
      <div className="step-dots" aria-label="第 2 步，共 3 步"><span className="done"/><span className="active"/><span/></div>
      <span className="onboarding-visual" aria-hidden="true">👂</span>
      <p className="eyebrow">發音測試</p><h1>聽聽看</h1><p>按下按鈕，應該會聽到「Hello, explorer!」。</p>
      <SpeakButton text="Hello, explorer!" label="播放發音測試" sourceType="instruction" />
      <p className="muted">若裝置無法播放，仍可用圖片與文字完成所有課程。</p>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setStep(0)}>上一步</button><button type="button" className="primary-button" onClick={() => setStep(2)}>開始示範課</button></div>
    </main>
  )

  const item = demoWords[demoIndex]
  return (
    <main className="onboarding-page centered">
      <div className="step-dots" aria-label="第 3 步，共 3 步"><span className="done"/><span className="done"/><span className="active"/></div>
      <p className="eyebrow">一分鐘示範課 · {demoIndex + 1}/3</p>
      <div className="demo-word"><span role="img" aria-label={item.visual.alt}>{item.visual.value}</span><h1>{item.word}</h1><p>{item.zhTW}</p><SpeakButton text={item.word} /></div>
      <div className="form-actions">
        {demoIndex < 2 ? <button type="button" className="primary-button" onClick={() => setDemoIndex((index) => index + 1)}>下一個單字</button>
          : <button type="button" className="primary-button" onClick={() => student && void finishOnboarding(student)}>完成並進入首頁</button>}
      </div>
    </main>
  )
}
