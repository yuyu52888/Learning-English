import { useMemo } from 'react'
import { AVATARS } from '../../app/config'
import { useQuest } from '../../app/QuestContext'
import type { AppPage } from '../../app/useHashNavigation'
import { isDue, isMastered } from '../../lib/scheduler'
import { vocabularyForGrade } from '../../data/vocabulary'

function sameLocalDay(iso: string, date = new Date()) {
  const value = new Date(iso)
  return value.getFullYear() === date.getFullYear() && value.getMonth() === date.getMonth() && value.getDate() === date.getDate()
}

function learningStreak(sessions: { completedAt: string }[]) {
  const dayKeys = new Set(sessions.map((session) => new Date(session.completedAt).toLocaleDateString('sv-SE')))
  const cursor = new Date()
  if (!dayKeys.has(cursor.toLocaleDateString('sv-SE'))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (dayKeys.has(cursor.toLocaleDateString('sv-SE'))) { streak += 1; cursor.setDate(cursor.getDate() - 1) }
  return streak
}

export function HomePage({ navigate }: { navigate: (page: AppPage) => void }) {
  const { activeProfile, progress, sessions, moduleProgress } = useQuest()
  const summary = useMemo(() => {
    const today = sessions.filter((session) => sameLocalDay(session.completedAt))
    const words = new Set(today.flatMap((session) => session.vocabularyIds))
    const reviewAnswers = today.filter((session) => session.mode === '複習').reduce((sum, session) => sum + session.questionCount, 0)
    return {
      minutes: Math.round(today.reduce((sum, session) => sum + session.durationSeconds, 0) / 60),
      courses: today.filter((session) => session.mode === '課程').length,
      dialogues: today.filter((session) => session.mode === '情境').length,
      words: words.size,
      reviewAnswers,
      due: progress.filter((item) => isDue(item)).length,
      mastered: progress.filter(isMastered).length,
      streak: learningStreak(sessions),
    }
  }, [progress, sessions])
  if (!activeProfile) return null
  const gradeTotal = vocabularyForGrade(activeProfile.grade).length
  const petLevel = Math.floor(activeProfile.petExperience / 30) + 1
  const recentBadge = sessions.length >= 20 ? '🏆 穩定探險家' : sessions.length >= 5 ? '🧭 情境探索家' : sessions.length >= 1 ? '🌟 第一課完成' : '🌱 準備出發'
  const dailyMissions = [
    { label: '完成一堂 3 分鐘課程', value: summary.courses, target: 1, page: 'learn' as const },
    { label: '練習 5 個生活單字', value: summary.words, target: 5, page: 'learn' as const },
    { label: '完成一次情境對話', value: summary.dialogues, target: 1, page: 'learn' as const },
    { label: '複習 3 個需要加強的單字', value: summary.reviewAnswers, target: 3, page: 'review' as const },
  ]
  return <div className="page home-page">
    <section className="hero-card"><div><p className="eyebrow">今天也一起前進</p><h1>{AVATARS[activeProfile.avatar].emoji} {activeProfile.nickname}，你好！</h1><p>每次 3～5 分鐘，跟 English Quest 夥伴完成自己的生活英文冒險。</p></div><button type="button" className="hero-action" onClick={() => navigate(summary.due ? 'review' : 'learn')}><span aria-hidden="true">{summary.due ? '🔁' : '🚀'}</span><strong>{summary.due ? `複習 ${summary.due} 個單字` : '開始今天的探險'}</strong><small>{summary.due ? '記憶會更牢固' : '選一個生活場景'}</small></button></section>
    <section aria-labelledby="today-title"><div className="section-heading"><h2 id="today-title">今日學習</h2><span>只和昨天的自己比較</span></div><div className="summary-grid"><article><span aria-hidden="true">⏱️</span><strong>{summary.minutes}</strong><small>分鐘</small></article><article><span aria-hidden="true">✅</span><strong>{summary.courses}</strong><small>完成課程</small></article><article><span aria-hidden="true">🌟</span><strong>{activeProfile.stars}</strong><small>累積星星</small></article><article><span aria-hidden="true">📚</span><strong>{summary.mastered}/{gradeTotal}</strong><small>已掌握單字</small></article><article><span aria-hidden="true">🔥</span><strong>{summary.streak}</strong><small>連續學習天數</small></article></div>{summary.streak === 0 ? <p className="positive-reminder">今天完成一個小任務，就能開始新的連續學習紀錄。</p> : null}</section>
    <section className="daily-missions" aria-labelledby="daily-missions-title"><div className="section-heading"><h2 id="daily-missions-title">今日任務</h2><span>完成任何一項都很棒</span></div><div>{dailyMissions.map((mission) => { const done = mission.value >= mission.target; return <button key={mission.label} type="button" onClick={() => navigate(mission.page)}><span aria-hidden="true">{done ? '⭐' : '○'}</span><strong>{mission.label}</strong><small>{Math.min(mission.value, mission.target)}/{mission.target}{done ? ' 已完成' : ''}</small></button> })}</div></section>
    <section className="learning-modules" aria-labelledby="learning-modules-title"><div className="section-heading"><h2 id="learning-modules-title">基礎學習專區</h2><span>從字母走到簡單拼讀</span></div><div>
      <button type="button" className="module-entry alphabet-entry" onClick={() => navigate('alphabet')}><span className="entry-art" aria-hidden="true"><i>A</i><i>a</i></span><span><strong>ABC 英文字母</strong><small>認識 26 個英文字母</small><span className="entry-progress"><span style={{ width: (moduleProgress.alphabetLettersCompleted.length / 26 * 100) + '%' }}/></span><em>{moduleProgress.alphabetLettersCompleted.length}/26 已完成</em></span><b aria-hidden="true">→</b></button>
      <button type="button" className="module-entry phonics-entry" onClick={() => navigate('phonics')}><span className="entry-art" aria-hidden="true"><i>c</i><i>a</i><i>t</i></span><span><strong>自然發音 Phonics</strong><small>聽聲音、找單字、練習拼讀</small><span className="entry-progress"><span style={{ width: (moduleProgress.phonicsLessonsCompleted.length / 6 * 100) + '%' }}/></span><em>{moduleProgress.phonicsLessonsCompleted.length}/6 階段完成</em></span><b aria-hidden="true">→</b></button>
    </div></section>
    <section className="pet-card" aria-labelledby="pet-title"><div className="pet-stage" aria-hidden="true">🐾<span>{AVATARS[activeProfile.avatar].emoji}</span></div><div><p className="eyebrow">冒險夥伴</p><h2 id="pet-title">等級 {petLevel}</h2><p>再答對 {30 - activeProfile.petExperience % 30} 題就能升級！</p><div className="mini-track"><span style={{ width: `${activeProfile.petExperience % 30 / 30 * 100}%` }} /></div></div></section>
    <section className="badge-card" aria-label="最近解鎖徽章"><span aria-hidden="true">🎖️</span><div><p className="eyebrow">最近解鎖徽章</p><strong>{recentBadge}</strong></div></section>
    <section className="quick-actions" aria-label="快速開始"><button type="button" onClick={() => navigate('learn')}><span>🗺️</span><strong>探索場景</strong><small>生活情境任務路線</small></button><button type="button" onClick={() => navigate('quiz')}><span>🧩</span><strong>快速 5 題</strong><small>混合圖片、聽力與句子</small></button><button type="button" onClick={() => navigate('progress')}><span>📊</span><strong>我的進步</strong><small>查看紀錄與徽章</small></button></section>
  </div>
}
