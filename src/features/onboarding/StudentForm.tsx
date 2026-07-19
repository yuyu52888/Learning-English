import { useState, type FormEvent } from 'react'
import { AVATARS } from '../../app/config'
import type { Avatar } from '../../types'
import { validateProfileInput } from '../../lib/validation'

export function StudentForm({ submitLabel, onSubmit, onCancel }: {
  submitLabel: string
  onSubmit: (input: { nickname: string; avatar: Avatar; grade: number }) => Promise<void> | void
  onCancel?: () => void
}) {
  const [nickname, setNickname] = useState('小星星')
  const [avatar, setAvatar] = useState<Avatar>('fox')
  const [grade, setGrade] = useState(3)
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const errors = validateProfileInput({ nickname, avatar, grade })
    if (errors.length) { setError(errors[0]); return }
    setSaving(true)
    setError(undefined)
    try { await onSubmit({ nickname, avatar, grade }) } catch (reason) {
      setError(reason instanceof Error ? reason.message : '無法建立學生檔案。')
      setSaving(false)
    }
  }

  return (
    <form className="student-form" onSubmit={(event) => void submit(event)}>
      <fieldset><legend>選一位冒險夥伴</legend><div className="avatar-grid">
        {(Object.entries(AVATARS) as [Avatar, (typeof AVATARS)[Avatar]][]).map(([id, item]) => (
          <label key={id} className={avatar === id ? 'avatar-option selected' : 'avatar-option'}>
            <input type="radio" name="avatar" value={id} checked={avatar === id} onChange={() => setAvatar(id)} />
            <span aria-hidden="true">{item.emoji}</span><small>{item.label}</small>
          </label>
        ))}
      </div></fieldset>
      <label className="field">暱稱<input value={nickname} maxLength={20} autoComplete="off" onChange={(event) => setNickname(event.target.value)} /></label>
      <label className="field">年級<select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>
        {[1, 2, 3, 4, 5, 6].map((value) => <option key={value} value={value}>{value} 年級{value === 3 ? '（建議起點）' : ''}</option>)}
      </select></label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="form-actions">
        {onCancel ? <button type="button" className="secondary-button" onClick={onCancel}>取消</button> : null}
        <button type="submit" className="primary-button" disabled={saving}>{saving ? '儲存中…' : submitLabel}</button>
      </div>
    </form>
  )
}
