import { useMemo } from 'react'
import { useQuest } from '../../app/QuestContext'
import { themes } from '../../data/themes'
import { vocabularyById } from '../../data/vocabulary'
import { isMastered } from '../../lib/scheduler'
import type { SkillArea } from '../../types'
import { ProgressBar } from '../../components/ProgressBar'
import { SpeakButton } from '../../components/SpeakButton'

function dayKey(date: Date) { return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}` }

const skillLabels: Record<SkillArea, { label: string; icon: string }> = {
  vocabulary: { label: '單字理解', icon: '🔤' }, image: { label: '圖片辨識', icon: '🖼️' }, listening: { label: '英文聽力', icon: '🎧' },
  sentence: { label: '句子理解', icon: '🧱' }, dialogue: { label: '情境對話', icon: '💬' },
}

export function ProgressPage() {
  const { progress, sessions } = useQuest()
  const stats = useMemo(() => {
    const recentDays = Array.from({ length: 7 }, (_, offset) => { const date = new Date(); date.setDate(date.getDate() - (6 - offset)); return date })
    const dayStats = recentDays.map((date) => {
      const items = sessions.filter((session) => dayKey(new Date(session.completedAt)) === dayKey(date))
      const total = items.reduce((sum, item) => sum + item.questionCount, 0)
      const correct = items.reduce((sum, item) => sum + item.correctCount, 0)
      return { label: date.toLocaleDateString('zh-TW', { weekday: 'short' }), minutes: Math.round(items.reduce((sum, item) => sum + item.durationSeconds, 0) / 60), accuracy: total ? Math.round(correct / total * 100) : 0 }
    })
    const skillEntries = (Object.keys(skillLabels) as SkillArea[]).map((area) => {
      const scores = sessions.map((session) => session.skillScores?.[area]).filter((score): score is number => typeof score === 'number')
      return [area, scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0] as const
    })
    return {
      newCount: Math.max(0, 480 - progress.length), learning: progress.filter((item) => item.box <= 2).length,
      familiar: progress.filter((item) => item.box >= 3 && !isMastered(item)).length, mastered: progress.filter(isMastered).length,
      hintCount: sessions.reduce((sum, session) => sum + (session.hintCount ?? 0), 0),
      dialogueCount: sessions.filter((session) => session.mode === '情境').length,
      skillScores: Object.fromEntries(skillEntries) as Record<SkillArea, number>, dayStats,
    }
  }, [progress, sessions])
  const maxMinutes = Math.max(1, ...stats.dayStats.map((day) => day.minutes))
  const worst = [...progress].filter((item) => item.wrongCount > 0 || (item.hintCount ?? 0) > 0).sort((a, b) => (b.wrongCount * 3 + (b.hintCount ?? 0)) - (a.wrongCount * 3 + (a.hintCount ?? 0))).slice(0, 10)

  return <div className="page progress-page"><header className="page-header"><p className="eyebrow">看見自己的小進步</p><h1>學習進度</h1><p>所有紀錄只保存在這台裝置。</p></header><section className="mastery-grid" aria-label="單字掌握狀態"><article><strong>{stats.newCount}</strong><span>尚未學習</span></article><article><strong>{stats.learning}</strong><span>學習中</span></article><article><strong>{stats.familiar}</strong><span>熟悉</span></article><article><strong>{stats.mastered}</strong><span>已掌握</span></article></section><section className="skill-section"><div className="section-heading"><h2>分項能力</h2><span>依不同題型與提示計算</span></div><div className="skill-grid">{(Object.keys(skillLabels) as SkillArea[]).map((area) => <article key={area}><span aria-hidden="true">{skillLabels[area].icon}</span><strong>{stats.skillScores[area]}%</strong><small>{skillLabels[area].label}</small></article>)}<article><span aria-hidden="true">💡</span><strong>{stats.hintCount}</strong><small>使用提示次數</small></article></div></section><div className="progress-layout"><section className="chart-card"><div className="section-heading"><h2>最近 7 天</h2><span>學習分鐘</span></div><div className="week-chart" aria-label="最近七天學習分鐘柱狀圖">{stats.dayStats.map((day) => <div key={day.label}><span className="bar-value">{day.minutes}</span><span className="bar" style={{ height: `${Math.max(4, day.minutes / maxMinutes * 110)}px` }}/><small>{day.label}</small></div>)}</div><div className="accuracy-row">{stats.dayStats.map((day) => <span key={day.label}>{day.label}<strong>{day.accuracy}%</strong></span>)}</div></section><section className="chart-card"><div className="section-heading"><h2>主題完成度</h2><span>已接觸／20</span></div><div className="theme-progress-list">{themes.map((theme) => { const count = progress.filter((item) => vocabularyById.get(item.vocabularyId)?.themeId === theme.id).length; return <ProgressBar key={theme.id} value={count / 20 * 100} label={`${theme.icon} ${theme.titleZhTW}`}/> })}</div></section></div><section className="wrong-book"><div className="section-heading"><h2>最近容易答錯或需要提示</h2><span>最多 10 個</span></div>{worst.length ? <div className="wrong-word-grid">{worst.map((item) => { const word = vocabularyById.get(item.vocabularyId); return word ? <article key={item.vocabularyId}><span>{word.visual.value}</span><div><strong>{word.word}</strong><small>答錯 {item.wrongCount} 次 · 提示 {item.hintCount ?? 0} 次</small></div><SpeakButton text={word.word} compact/></article> : null })}</div> : <p className="empty-message">還沒有錯題或提示紀錄，完成測驗後會顯示在這裡。</p>}</section><section className="records"><div className="section-heading"><h2>詳細學習紀錄</h2><span>{sessions.length} 筆 · 情境 {stats.dialogueCount} 次</span></div>{sessions.length ? <div className="table-scroll"><table><thead><tr><th>日期</th><th>模式</th><th>主題</th><th>題數</th><th>答對</th><th>提示</th><th>題型</th><th>秒數</th><th>獎勵</th></tr></thead><tbody>{sessions.map((session) => <tr key={session.id}><td>{new Date(session.completedAt).toLocaleString('zh-TW')}</td><td>{session.mode}</td><td>{session.themeId}</td><td>{session.questionCount}</td><td>{session.correctCount}</td><td>{session.hintCount ?? 0}</td><td>{Object.keys(session.questionTypeCounts ?? {}).join('、') || '基礎'}</td><td>{session.durationSeconds}</td><td>{session.stars}⭐ {session.coins}🪙</td></tr>)}</tbody></table></div> : <p className="empty-message">完成第一堂課後，這裡會出現詳細紀錄。</p>}</section></div>
}
