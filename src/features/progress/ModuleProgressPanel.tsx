import { useMemo } from 'react'
import { useQuest } from '../../app/QuestContext'
import { alphabetById } from '../../data/alphabet'
import { phonicsSoundById } from '../../data/phonics'
import { ProgressBar } from '../../components/ProgressBar'

export function ModuleProgressPanel() {
  const { moduleProgress } = useQuest()
  const difficult = useMemo(() => {
    const scores = new Map<string, { misses: number; module: 'alphabet' | 'phonics' }>()
    for (const record of moduleProgress.practiceHistory) {
      const misses = Math.max(0, record.questionCount - record.correctCount)
      if (!misses) continue
      for (const id of record.itemIds) {
        const current = scores.get(id)
        scores.set(id, { misses: (current?.misses ?? 0) + misses, module: record.module })
      }
    }
    return [...scores.entries()].sort((left, right) => right[1].misses - left[1].misses).slice(0, 8)
  }, [moduleProgress.practiceHistory])

  const metrics = [
    { label: '英文字母完成度', value: Math.round(moduleProgress.alphabetLettersCompleted.length / 26 * 100), detail: moduleProgress.alphabetLettersCompleted.length + '/26' },
    { label: '大小寫辨識', value: Math.round((moduleProgress.uppercaseAccuracy + moduleProgress.lowercaseAccuracy) / 2), detail: '大寫 ' + moduleProgress.uppercaseAccuracy + '% · 小寫 ' + moduleProgress.lowercaseAccuracy + '%' },
    { label: '字母聽力', value: moduleProgress.letterListeningAccuracy, detail: moduleProgress.letterListeningAccuracy + '%' },
    { label: '自然發音完成度', value: Math.round(moduleProgress.phonicsLessonsCompleted.length / 6 * 100), detail: moduleProgress.phonicsLessonsCompleted.length + '/6 階段' },
    { label: '短母音表現', value: moduleProgress.shortVowelAccuracy, detail: moduleProgress.shortVowelAccuracy + '%' },
    { label: '開頭音辨識', value: moduleProgress.initialSoundAccuracy, detail: moduleProgress.initialSoundAccuracy + '%' },
    { label: 'CVC 拼讀表現', value: moduleProgress.cvcBlendingAccuracy, detail: moduleProgress.cvcBlendingAccuracy + '%' },
  ]

  return <section className="page module-progress-dashboard" aria-labelledby="foundation-progress-title"><div className="section-heading"><h2 id="foundation-progress-title">字母與自然發音</h2><span>本機個人進度</span></div><div className="foundation-metrics">{metrics.map((metric) => <article key={metric.label}><ProgressBar value={metric.value} label={metric.label}/><strong>{metric.detail}</strong></article>)}</div><p className="privacy-note">自然發音累積練習 {Math.round(moduleProgress.phonicsPracticeMinutes)} 分鐘。</p><div className="section-heading"><h2>最近容易答錯的字母或聲音</h2><span>依練習紀錄排序</span></div>{difficult.length ? <div className="difficult-chip-list">{difficult.map(([id, value]) => <span key={id}><strong>{alphabetById.get(id)?.uppercase ?? phonicsSoundById.get(id)?.titleEn ?? id}</strong><small>需要再練 {value.misses} 次 · {value.module === 'alphabet' ? '字母' : '自然發音'}</small></span>)}</div> : <p className="empty-message">目前沒有答錯紀錄，完成互動練習後會顯示在這裡。</p>}</section>
}
