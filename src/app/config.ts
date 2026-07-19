export const APP_CONFIG = {
  nameZhTW: '英語小探險',
  nameEn: 'English Quest',
  repositoryName: 'english-quest-pwa',
  schemaVersion: 3,
  maxProfiles: 6,
  maxNicknameLength: 20,
  restReminderMinutes: 20,
} as const

export const AVATARS = {
  fox: { emoji: '🦊', label: '小狐狸' },
  owl: { emoji: '🦉', label: '小貓頭鷹' },
  cat: { emoji: '🐱', label: '小貓' },
  dog: { emoji: '🐶', label: '小狗' },
  rabbit: { emoji: '🐰', label: '小兔子' },
  bear: { emoji: '🐻', label: '小熊' },
} as const
