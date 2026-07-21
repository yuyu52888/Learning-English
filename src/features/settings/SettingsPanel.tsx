import { useRef, useState, type ChangeEvent } from 'react'
import { useQuest } from '../../app/QuestContext'
import { APP_CONFIG } from '../../app/config'
import { sessionsToCsv, downloadTextFile, validateBackupText } from '../../lib/export'
import { SPEECH_RATE_OPTIONS } from '../../lib/settings'
import type { SpeechRate, TranslationDisplayMode } from '../../types'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { SpeakButton } from '../../components/SpeakButton'
import { SpeechDiagnostics } from '../../components/SpeechDiagnostics'
import { VoiceSettings } from '../../components/VoiceSettings'

const translationModes: Array<{ value: TranslationDisplayMode; label: string; note: string }> = [
  { value: 'bilingual', label: '英中同步', note: '對話英文與繁體中文同時顯示' },
  { value: 'english-then-chinese', label: '先英後中', note: '先閱讀英文，再按按鈕顯示中文' },
  { value: 'english-challenge', label: '英文挑戰', note: '作答前不顯示中文，回饋時再顯示' },
]

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { activeProfile, profiles, sessions, moduleProgress, settings, updateActiveProfile, updateSettings, resetActiveProgress, makeBackup, restoreBackup } = useQuest()
  const [adminOpen, setAdminOpen] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [newPin, setNewPin] = useState(settings.parentPin ?? '')
  const [message, setMessage] = useState<string>()
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const patchSettings = (patch: Partial<typeof settings>) => void updateSettings({ ...settings, ...patch })
  const unlock = () => {
    if (!settings.parentPin || pinInput === settings.parentPin) { setAdminOpen(true); setMessage(undefined) }
    else setMessage('PIN 不正確，請再試一次。')
  }
  const savePin = () => {
    if (newPin && !/^\d{4}$/.test(newPin)) { setMessage('PIN 必須是 4 位數字，或留空略過。'); return }
    patchSettings({ parentPin: newPin || undefined }); setMessage('PIN 已儲存。')
  }
  const exportJson = async () => {
    const backup = await makeBackup()
    downloadTextFile(JSON.stringify(backup, null, 2), `english-quest-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json;charset=utf-8')
    setMessage('JSON 備份已建立。')
  }
  const exportCsv = () => {
    downloadTextFile(sessionsToCsv(sessions, profiles, [moduleProgress]), `english-quest-records-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8')
    setMessage('CSV 學習紀錄已建立。')
  }
  const importJson = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setMessage('備份檔超過 5 MB 上限。'); return }
    const checked = validateBackupText(await file.text())
    if (!checked.ok) { setMessage(checked.error); return }
    try { await restoreBackup(checked.data); setMessage('資料已安全還原。') } catch { setMessage('還原失敗，原有資料沒有被覆蓋。') }
    event.target.value = ''
  }

  return <div className="panel-backdrop" role="presentation"><aside className="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
    <header><div><p className="eyebrow">本機偏好</p><h1 id="settings-title">設定</h1></div><button type="button" className="icon-button" onClick={onClose} aria-label="關閉設定">×</button></header>
    <section><h2>發音與閱讀</h2>
      <VoiceSettings/>
      <fieldset className="setting-options"><legend>語音速度：{settings.speechRate}×</legend><div className="rate-grid">{SPEECH_RATE_OPTIONS.map((option) => <button key={option.value} type="button" className={settings.speechRate === option.value ? 'selected' : ''} aria-pressed={settings.speechRate === option.value} onClick={() => patchSettings({ speechRate: option.value as SpeechRate })}><strong>{option.value}×</strong><span>{option.label}</span></button>)}</div></fieldset>
      {activeProfile ? <fieldset className="setting-options"><legend>{activeProfile.nickname} 的對話翻譯模式</legend><div className="support-mode-grid">{translationModes.map((mode) => <button key={mode.value} type="button" className={activeProfile.translationDisplayMode === mode.value ? 'selected' : ''} aria-pressed={activeProfile.translationDisplayMode === mode.value} onClick={() => void updateActiveProfile({ ...activeProfile, translationDisplayMode: mode.value })}><strong>{mode.label}</strong><small>{mode.note}</small></button>)}</div></fieldset> : null}
      <label className="toggle"><span><strong>英文發音</strong><small>使用裝置提供的 Web Speech voice</small></span><input type="checkbox" checked={settings.speechEnabled} onChange={(event) => patchSettings({ speechEnabled: event.target.checked })}/></label>
<label className="toggle"><span><strong>顯示 KK 音標</strong><small>在字母、自然發音與拼讀中顯示發音提示</small></span><input aria-label="顯示 KK 音標" type="checkbox" checked={settings.kkDisplayEnabled} onChange={(event) => patchSettings({ kkDisplayEnabled: event.target.checked })}/></label>
      <label className="toggle"><span><strong>較大字體</strong><small>適合需要更清楚閱讀的學生</small></span><input type="checkbox" checked={settings.largerText} onChange={(event) => patchSettings({ largerText: event.target.checked })}/></label>
      <label className="toggle"><span><strong>減少動態效果</strong><small>關閉非必要動畫</small></span><input type="checkbox" checked={settings.reducedMotion} onChange={(event) => patchSettings({ reducedMotion: event.target.checked })}/></label>
      <label className="toggle"><span><strong>20 分鐘休息提醒</strong><small>只提醒，不強制中斷</small></span><input type="checkbox" checked={settings.restReminder} onChange={(event) => patchSettings({ restReminder: event.target.checked })}/></label>
      <SpeechDiagnostics locale={settings.speechLocale} preferredVoiceKey={settings.voiceSelectionMode === 'manual' ? settings.selectedEnglishVoiceId : undefined}/>
      <SpeakButton text="Hello! Welcome to English Quest. Let’s learn English together." label="試聽英文語音" buttonText="試聽英文語音" sourceType="settingsTest"/>
    </section>
    <section><h2>家長／老師管理</h2>{adminOpen ? <div className="admin-tools">
      {activeProfile ? <label className="field">{activeProfile.nickname} 的年級<select value={activeProfile.grade} onChange={(event) => void updateActiveProfile({ ...activeProfile, grade: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6].map((grade) => <option key={grade} value={grade}>{grade} 年級</option>)}</select></label> : null}
      <label className="field">設定 4 位數 PIN（可留空）<input inputMode="numeric" maxLength={4} value={newPin} onChange={(event) => setNewPin(event.target.value.replace(/\D/g, ''))}/></label><button type="button" className="secondary-button" onClick={savePin}>儲存 PIN</button>
      <div className="admin-action-grid"><button type="button" onClick={() => void exportJson()}>💾 匯出 JSON 備份</button><button type="button" onClick={exportCsv}>📊 匯出 CSV 紀錄</button><button type="button" onClick={() => fileRef.current?.click()}>📥 匯入 JSON 還原</button><button type="button" className="danger-outline" onClick={() => setConfirmReset(true)}>🧹 重設目前進度</button></div>
      <input ref={fileRef} className="sr-only" type="file" accept="application/json,.json" onChange={(event) => void importJson(event)}/><p className="privacy-note">清除瀏覽器資料可能刪除進度，建議定期匯出 JSON。匯入前會驗證並執行相容 migration，失敗時不破壞原資料。</p>
    </div> : <div className="pin-box"><p>{settings.parentPin ? '輸入本機 4 位數 PIN 進入管理。' : '目前未設定 PIN，可直接進入；危險操作仍需再次確認。'}</p>{settings.parentPin ? <input aria-label="家長管理 PIN" inputMode="numeric" maxLength={4} value={pinInput} onChange={(event) => setPinInput(event.target.value.replace(/\D/g, ''))}/> : null}<button type="button" className="secondary-button" onClick={unlock}>進入管理模式</button></div>}</section>
    <section className="about-box"><h2>關於資料</h2><p>版本 {APP_CONFIG.schemaVersion} · 最多 {APP_CONFIG.maxProfiles} 位本機學生 · 無廣告、無追蹤、無雲端帳號。</p></section>
    {message ? <p className="panel-message" role="status">{message}</p> : null}
    {confirmReset ? <ConfirmDialog title="重設目前學生進度？" message="這會刪除目前學生的答題、複習與學習紀錄，其他學生不受影響。請先匯出備份；此操作無法復原。" confirmLabel="確認重設" onCancel={() => setConfirmReset(false)} onConfirm={() => void resetActiveProgress().then(() => { setConfirmReset(false); setMessage('目前學生進度已重設。') })}/> : null}
  </aside></div>
}
