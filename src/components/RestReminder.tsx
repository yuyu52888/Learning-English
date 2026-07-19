import { useEffect, useState } from 'react'
import { APP_CONFIG } from '../app/config'
import { useQuest } from '../app/QuestContext'

export function RestReminder() {
  const { settings } = useQuest()
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!settings.restReminder) return
    const timer = window.setTimeout(() => setShow(true), APP_CONFIG.restReminderMinutes * 60 * 1000)
    return () => window.clearTimeout(timer)
  }, [settings.restReminder])
  if (!show) return null
  return <div className="dialog-backdrop" role="presentation"><section className="dialog rest-dialog" role="dialog" aria-modal="true" aria-labelledby="rest-title"><span aria-hidden="true">🌿</span><h2 id="rest-title">眼睛休息一下吧</h2><p>你已經專心學習一段時間。看看遠方、伸伸手，準備好再繼續。</p><button type="button" className="primary-button" onClick={() => setShow(false)}>我休息好了</button></section></div>
}
