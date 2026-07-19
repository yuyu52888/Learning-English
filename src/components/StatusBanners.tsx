import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { removeOutdatedAppCaches, requestServiceWorkerUpdate } from '../lib/pwa'

export function OfflineStatusBanner() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  useEffect(() => { void removeOutdatedAppCaches() }, [])
  return online ? null : <div className="status-banner" role="status">📴 目前離線，仍可使用內建課程與保存進度。</div>
}

export function PwaUpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW()
  useEffect(() => {
    const check = () => { if (document.visibilityState === 'visible') void requestServiceWorkerUpdate() }
    void requestServiceWorkerUpdate()
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => { window.removeEventListener('focus', check); document.removeEventListener('visibilitychange', check) }
  }, [])
  return needRefresh ? (
    <div className="status-banner update" role="status">
      <span>✨ 有新版本可用，完成目前作答後請更新並重新載入。</span>
      <button type="button" onClick={() => void updateServiceWorker(true)}>更新並重新載入</button>
      <button type="button" className="text-button" onClick={() => setNeedRefresh(false)}>稍後</button>
    </div>
  ) : null
}
