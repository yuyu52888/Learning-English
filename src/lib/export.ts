import type { BackupPayload, LearningSession, ListeningAnswerDetail, ModuleProgress, Profile, WordProgress } from '../types'
import { APP_CONFIG } from '../app/config'
import { normalizeProfile } from './profile'
import { normalizeSettings, safeSpeechRate } from './settings'
import { normalizeModuleProgress } from './moduleProgress'

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function sessionsToCsv(sessions: LearningSession[], profiles: Profile[], moduleProgress: ModuleProgress[] = []): string {
  const modules = new Map(moduleProgress.map((progress) => [progress.profileId, progress]))
  const names = new Map(profiles.map((profile) => [profile.id, profile.nickname]))
  const rows = sessions.map((session) => [
    new Date(session.completedAt).toLocaleString('zh-TW'), names.get(session.profileId) ?? '已刪除學生', session.themeId,
    session.mode, session.questionCount, session.correctCount,
    session.questionCount ? `${Math.round(session.correctCount / session.questionCount * 100)}%` : '0%',
    session.hintCount ?? 0, session.retryCorrectCount ?? 0,
    Object.entries(session.questionTypeCounts ?? {}).map(([type, count]) => `${type}:${count}`).join(' | '),
    session.scenarioId ?? '', Object.entries(session.skillScores ?? {}).map(([skill, score]) => `${skill}:${score}%`).join(' | '),
    session.listeningSummary?.playCount ?? 0, session.listeningSummary?.replayCount ?? 0,
    session.listeningSummary?.rateChangeCount ?? 0, session.listeningSummary?.slowedAnswerCount ?? 0,
    session.durationSeconds, session.newWords, session.reviewWords, `${session.stars} 星／${session.coins} 金幣`,
    modules.get(session.profileId)?.alphabetLettersCompleted.length ?? 0,
    modules.get(session.profileId)?.uppercaseAccuracy ?? 0, modules.get(session.profileId)?.lowercaseAccuracy ?? 0,
    modules.get(session.profileId)?.letterListeningAccuracy ?? 0, modules.get(session.profileId)?.phonicsLessonsCompleted.length ?? 0,
    modules.get(session.profileId)?.shortVowelAccuracy ?? 0, modules.get(session.profileId)?.initialSoundAccuracy ?? 0,
    modules.get(session.profileId)?.cvcBlendingAccuracy ?? 0, Math.round(modules.get(session.profileId)?.phonicsPracticeMinutes ?? 0),
  ])
  const moduleRows = moduleProgress.flatMap((progress) => progress.practiceHistory.map((record) => [
    new Date(record.completedAt).toLocaleString('zh-TW'), names.get(record.profileId) ?? '已刪除學生', record.activityType,
    record.module === 'alphabet' ? '字母' : '自然發音', record.questionCount, record.correctCount,
    `${Math.round(record.correctCount / record.questionCount * 100)}%`, 0, 0, record.itemIds.join(' | '), '', '',
    0, 0, 0, 0, record.durationSeconds, 0, 0, '',
    progress.alphabetLettersCompleted.length, progress.uppercaseAccuracy, progress.lowercaseAccuracy, progress.letterListeningAccuracy,
    progress.phonicsLessonsCompleted.length, progress.shortVowelAccuracy, progress.initialSoundAccuracy, progress.cvcBlendingAccuracy,
    Math.round(progress.phonicsPracticeMinutes),
  ]))
  const header = [
    '日期時間', '學生', '主題', '模式', '題數', '答對', '正確率', '提示次數', '重試答對', '題型統計', '情境 ID', '分項能力',
    '語音播放次數', '重播次數', '題中變速次數', '慢速後答對', '花費秒數', '新學單字', '複習單字', '獎勵',
    '完成字母數', '大寫正確率', '小寫正確率', '字母聽力正確率', '完成自然發音課程數', '短母音正確率',
    '開頭音正確率', 'CVC 拼讀正確率', '自然發音練習分鐘',
  ]
  const reviewHeader = ['studentId', 'domain', 'sourceId', 'dueAt', 'lastReviewedAt', 'intervalDays', 'successStreak', 'failureCount', 'weaknessScore', 'lastResult']
  const reviewRows = moduleProgress.flatMap((progress) => progress.reviewItems.map((item) => [item.studentId, item.domain, item.sourceId, item.dueAt, item.lastReviewedAt ?? '', item.intervalDays, item.successStreak, item.failureCount, item.weaknessScore, item.lastResult ?? '']))
  const core = [header, ...rows, ...moduleRows].map((row) => row.map(csvCell).join(',')).join('\r\n')
  const review = reviewRows.length ? `\r\n\r\n${reviewHeader.join(',')}\r\n${reviewRows.map((row) => row.map(csvCell).join(',')).join('\r\n')}` : ''
  return `\ufeff${core}${review}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function migrateProgress(value: unknown): WordProgress | undefined {
  if (!isRecord(value) || typeof value.profileId !== 'string' || typeof value.vocabularyId !== 'string') return undefined
  return {
    ...(value as unknown as WordProgress),
    recentResults: Array.isArray(value.recentResults) ? value.recentResults.filter((item): item is boolean => typeof item === 'boolean') : [],
    hintCount: typeof value.hintCount === 'number' ? Math.max(0, value.hintCount) : 0,
    retryCorrectCount: typeof value.retryCorrectCount === 'number' ? Math.max(0, value.retryCorrectCount) : 0,
    skillPerformance: isRecord(value.skillPerformance) ? value.skillPerformance as WordProgress['skillPerformance'] : {},
  }
}

function migrateSession(value: unknown): LearningSession | undefined {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.profileId !== 'string') return undefined
  const listening = isRecord(value.listeningSummary) ? value.listeningSummary : {}
  const listeningAnswers: ListeningAnswerDetail[] = Array.isArray(value.listeningAnswers)
    ? value.listeningAnswers.filter(isRecord).map((answer) => ({
      vocabularyId: typeof answer.vocabularyId === 'string' ? answer.vocabularyId : '',
      speechRate: safeSpeechRate(answer.speechRate),
      playCount: typeof answer.playCount === 'number' ? Math.max(0, answer.playCount) : 0,
      replayCount: typeof answer.replayCount === 'number' ? Math.max(0, answer.replayCount) : 0,
      changedRateDuringQuestion: answer.changedRateDuringQuestion === true,
      answerCorrect: answer.answerCorrect === true,
      responseTime: typeof answer.responseTime === 'number' ? Math.max(0, answer.responseTime) : 0,
      hintUsed: typeof answer.hintUsed === 'number' ? Math.max(0, answer.hintUsed) : 0,
    })).filter((answer) => answer.vocabularyId)
    : []
  return {
    ...(value as unknown as LearningSession),
    hintCount: typeof value.hintCount === 'number' ? Math.max(0, value.hintCount) : 0,
    retryCorrectCount: typeof value.retryCorrectCount === 'number' ? Math.max(0, value.retryCorrectCount) : 0,
    questionTypeCounts: isRecord(value.questionTypeCounts) ? value.questionTypeCounts as LearningSession['questionTypeCounts'] : {},
    skillScores: isRecord(value.skillScores) ? value.skillScores as LearningSession['skillScores'] : {},
    listeningAnswers,
    listeningSummary: {
      playCount: typeof listening.playCount === 'number' ? Math.max(0, listening.playCount) : 0,
      replayCount: typeof listening.replayCount === 'number' ? Math.max(0, listening.replayCount) : 0,
      rateChangeCount: typeof listening.rateChangeCount === 'number' ? Math.max(0, listening.rateChangeCount) : 0,
      slowedAnswerCount: typeof listening.slowedAnswerCount === 'number' ? Math.max(0, listening.slowedAnswerCount) : 0,
    },
  }
}

export function validateBackupText(text: string): { ok: true; data: BackupPayload } | { ok: false; error: string } {
  if (new Blob([text]).size > 5 * 1024 * 1024) return { ok: false, error: '備份檔超過 5 MB 上限。' }
  let value: unknown
  try { value = JSON.parse(text) } catch { return { ok: false, error: '檔案不是有效的 JSON。' } }
  if (!isRecord(value) || ![1, 2, 3, 4, APP_CONFIG.schemaVersion].includes(Number(value.schemaVersion))) return { ok: false, error: '備份版本不相容。' }
  const arrayKeys = ['profiles', 'wordProgress', 'sessions', 'settings', 'achievements', 'appMeta'] as const
  if (!arrayKeys.every((key) => Array.isArray(value[key]))) return { ok: false, error: '備份缺少必要的資料表。' }
  const rawProfiles = value.profiles as unknown[]
  if (rawProfiles.some((profile) => !isRecord(profile) || typeof profile.id !== 'string' || typeof profile.nickname !== 'string')) return { ok: false, error: '學生資料格式錯誤。' }
  if (rawProfiles.length > APP_CONFIG.maxProfiles) return { ok: false, error: `學生檔案不可超過 ${APP_CONFIG.maxProfiles} 位。` }
  const profiles = rawProfiles.map((profile) => normalizeProfile(profile as Record<string, unknown>))
  const wordProgress = (value.wordProgress as unknown[]).map(migrateProgress)
  const sessions = (value.sessions as unknown[]).map(migrateSession)
  if (wordProgress.some((item) => !item) || sessions.some((item) => !item)) return { ok: false, error: '學習紀錄格式錯誤。' }
  const settingsSource = (value.settings as unknown[])[0]
  const settings = settingsSource && isRecord(settingsSource) ? [normalizeSettings(settingsSource, APP_CONFIG.schemaVersion)] : []
  const rawModuleProgress = Array.isArray(value.moduleProgress) ? value.moduleProgress : []
  if (rawModuleProgress.some((item) => !isRecord(item) || typeof item.profileId !== 'string')) return { ok: false, error: '字母或自然發音進度格式錯誤。' }
  const moduleProgress = rawModuleProgress.map((item) => normalizeModuleProgress(item as unknown as ModuleProgress))
  return {
    ok: true,
    data: {
      schemaVersion: APP_CONFIG.schemaVersion,
      exportedAt: typeof value.exportedAt === 'string' ? value.exportedAt : new Date().toISOString(),
      profiles,
      wordProgress: wordProgress as WordProgress[],
      sessions: sessions as LearningSession[],
      settings,
      achievements: value.achievements as BackupPayload['achievements'],
      appMeta: [{ id: 'meta', schemaVersion: APP_CONFIG.schemaVersion, updatedAt: new Date().toISOString() }],
      moduleProgress,
    },
  }
}

export function downloadTextFile(content: string, filename: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
