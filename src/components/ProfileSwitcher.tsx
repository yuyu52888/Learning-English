import { AVATARS } from '../app/config'
import { useQuest } from '../app/QuestContext'

export function ProfileSwitcher({ onAdd }: { onAdd: () => void }) {
  const { profiles, activeProfile, switchProfile } = useQuest()
  return (
    <div className="profile-switcher">
      <label htmlFor="profile-select" className="sr-only">切換學生</label>
      <select id="profile-select" value={activeProfile?.id ?? ''} onChange={(event) => void switchProfile(event.target.value)}>
        {profiles.map((profile) => <option key={profile.id} value={profile.id}>{AVATARS[profile.avatar].emoji} {profile.nickname}</option>)}
      </select>
      <button type="button" className="icon-button" onClick={onAdd} aria-label="新增學生">＋</button>
    </div>
  )
}
