import { useEffect, useState } from 'react'
import { QuestProvider, useQuest } from './QuestContext'
import { useHashNavigation } from './useHashNavigation'
import { Onboarding } from '../features/onboarding/Onboarding'
import { StudentForm } from '../features/onboarding/StudentForm'
import { HomePage } from '../features/home/HomePage'
import { LearnPage } from '../features/learn/LearnPage'
import { ReviewPage } from '../features/review/ReviewPage'
import { QuizPage } from '../features/quiz/QuizPage'
import { VocabularyQuizPage } from '../features/quiz/VocabularyQuizPage'
import { AlphabetPage } from '../features/alphabet/AlphabetPage'
import { PhonicsPage } from '../features/phonics/PhonicsPage'
import { ProgressPage } from '../features/progress/ProgressPage'
import { ModuleProgressPanel } from '../features/progress/ModuleProgressPanel'
import { SettingsPanel } from '../features/settings/SettingsPanel'
import { BottomNav } from '../components/BottomNav'
import { ProfileSwitcher } from '../components/ProfileSwitcher'
import { InstallPrompt } from '../components/InstallPrompt'
import { OfflineStatusBanner, PwaUpdatePrompt } from '../components/StatusBanners'
import { RestReminder } from '../components/RestReminder'
import { stopSpeaking } from '../lib/speech'

function QuestApp() {
  const { loading, error, profiles, settings, addProfile, refresh } = useQuest()
  const { page, navigate } = useHashNavigation()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [addProfileOpen, setAddProfileOpen] = useState(false)
  useEffect(() => () => stopSpeaking(), [page])

  if (loading) return <main className="loading-screen"><div className="loading-mark" aria-hidden="true">★</div><h1>英語小探險</h1><p>正在準備你的冒險地圖…</p></main>
  if (error) return <main className="error-screen"><span aria-hidden="true">🧰</span><h1>本機資料暫時無法開啟</h1><p>{error}</p><button type="button" className="primary-button" onClick={() => void refresh()}>再試一次</button></main>
  if (!profiles.length) return <Onboarding />

  return <div className={`app-shell ${settings.largerText ? 'large-text' : ''} ${settings.reducedMotion ? 'reduce-motion' : ''}`}>
    <header className="app-header"><a className="brand" href="#/home" aria-label="回到英語小探險首頁"><span aria-hidden="true">★</span><span><strong>英語小探險</strong><small>English Quest</small></span></a><div className="header-actions"><ProfileSwitcher onAdd={() => setAddProfileOpen(true)}/><button type="button" className="icon-button settings-button" onClick={() => setSettingsOpen(true)} aria-label="開啟設定">⚙️</button></div></header>
    <main id="main-content" className="app-content">
      {page === 'home' ? <HomePage navigate={navigate}/> : null}
      {page === 'learn' ? <LearnPage/> : null}
      {page === 'review' ? <ReviewPage/> : null}
      {page === 'quiz' ? <QuizPage/> : null}
      {page === 'vocabulary-quiz' ? <VocabularyQuizPage/> : null}
      {page === 'progress' ? <><ProgressPage/><ModuleProgressPanel/></> : null}
      {page === 'alphabet' ? <AlphabetPage navigate={navigate}/> : null}
      {page === 'phonics' ? <PhonicsPage navigate={navigate}/> : null}
    </main>
    <InstallPrompt/><BottomNav current={page} navigate={navigate}/><RestReminder/>
    {settingsOpen ? <SettingsPanel onClose={() => setSettingsOpen(false)}/> : null}
    {addProfileOpen ? <div className="dialog-backdrop" role="presentation"><section className="dialog add-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="add-profile-title"><h2 id="add-profile-title">新增學生檔案</h2><p>每位學生的學習進度會分開保存。</p><StudentForm submitLabel="建立並切換" onCancel={() => setAddProfileOpen(false)} onSubmit={async (input) => { await addProfile(input); setAddProfileOpen(false) }}/></section></div> : null}
  </div>
}

export function App() {
  return <>
    <OfflineStatusBanner/>
    <PwaUpdatePrompt/>
    <QuestProvider><QuestApp/></QuestProvider>
  </>
}
