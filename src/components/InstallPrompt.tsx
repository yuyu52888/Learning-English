import { useEffect, useState } from 'react'

interface InstallEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
}

export function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent>()
  const [showIosHelp, setShowIosHelp] = useState(false)
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem('install-dismissed') === 'yes')
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)

  useEffect(() => {
    const listener = (value: Event) => { value.preventDefault(); setEvent(value as InstallEvent) }
    window.addEventListener('beforeinstallprompt', listener)
    return () => window.removeEventListener('beforeinstallprompt', listener)
  }, [])
  if (dismissed || isStandalone() || (!event && !isIos)) return null

  const dismiss = () => { sessionStorage.setItem('install-dismissed', 'yes'); setDismissed(true) }
  return (
    <aside className="install-card" aria-label="安裝應用程式">
      <span aria-hidden="true">📲</span>
      <div><strong>把英語小探險加到主畫面</strong><p>{isIos ? '離線開啟更方便。' : '安裝後可像 App 一樣開啟。'}</p></div>
      {event ? <button type="button" onClick={() => void event.prompt()}>安裝</button> : <button type="button" onClick={() => setShowIosHelp(true)}>查看方法</button>}
      <button type="button" className="icon-button" aria-label="關閉安裝提示" onClick={dismiss}>×</button>
      {showIosHelp ? <p className="ios-help" role="status">在 Safari 點「分享」圖示，再選「加入主畫面」。</p> : null}
    </aside>
  )
}
