import { APP_CONFIG } from '../app/config'
import type { Avatar, GradeBand } from '../types'

const avatarValues: Avatar[] = ['fox', 'owl', 'cat', 'dog', 'rabbit', 'bear']

export function validateProfileInput(input: { nickname: string; avatar: string; grade: number }): string[] {
  const errors: string[] = []
  const nickname = input.nickname.trim()
  if (!nickname) errors.push('請輸入暱稱。')
  if ([...nickname].length > APP_CONFIG.maxNicknameLength) errors.push(`暱稱最多 ${APP_CONFIG.maxNicknameLength} 個字。`)
  if (!avatarValues.includes(input.avatar as Avatar)) errors.push('請選擇有效頭像。')
  if (!Number.isInteger(input.grade) || input.grade < 1 || input.grade > 6) errors.push('年級必須是 1 到 6。')
  return errors
}

export function gradeToBand(grade: number): GradeBand {
  return grade <= 2 ? 'A' : grade <= 4 ? 'B' : 'C'
}
