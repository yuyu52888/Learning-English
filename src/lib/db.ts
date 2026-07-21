import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { APP_CONFIG } from '../app/config'
import type {
  AchievementRecord, AnswerRecord, AppMeta, AppSettings, Avatar, BackupPayload, LearningSession, ModuleActivityType,
  ModulePracticeRecord, ModuleProgress, Profile, SkillArea, WordProgress,
} from '../types'
import { applyAnswer, initialWordProgress } from './scheduler'
import { normalizeProfile } from './profile'
import { normalizeSettings } from './settings'
import { validateProfileInput } from './validation'

import { emptyModuleProgress, ensureReviewItem, normalizeModuleProgress, recordReviewResult as applyReviewResult, updateVocabularyQuestionProgress, withPracticeRecord, type VocabularyQuestionProgressInput } from './moduleProgress'
import type { ReviewResult } from '../types'
interface QuestDatabase extends DBSchema {
  profiles: { key: string; value: Profile; indexes: { 'by-created': string } }
  wordProgress: { key: [string, string]; value: WordProgress; indexes: { 'by-profile': string; 'by-review': string } }
  sessions: { key: string; value: LearningSession; indexes: { 'by-profile': string; 'by-completed': string } }
  settings: { key: 'global'; value: AppSettings }
  achievements: { key: string; value: AchievementRecord; indexes: { 'by-profile': string } }
  appMeta: { key: 'meta'; value: AppMeta }
  moduleProgress: { key: string; value: ModuleProgress }
}

const DB_NAME = 'english-quest'
const DB_VERSION = 4
let databasePromise: Promise<IDBPDatabase<QuestDatabase>> | undefined

export const DEFAULT_SETTINGS: AppSettings = normalizeSettings({}, APP_CONFIG.schemaVersion)

export function getDatabase(): Promise<IDBPDatabase<QuestDatabase>> {
  if (!databasePromise) {
    databasePromise = openDB<QuestDatabase>(DB_NAME, DB_VERSION, {
      upgrade(database, oldVersion) {
        if (oldVersion < 1) {
          const profiles = database.createObjectStore('profiles', { keyPath: 'id' })
          profiles.createIndex('by-created', 'createdAt')
          const progress = database.createObjectStore('wordProgress', { keyPath: ['profileId', 'vocabularyId'] })
          progress.createIndex('by-profile', 'profileId')
          progress.createIndex('by-review', 'nextReviewAt')
          const sessions = database.createObjectStore('sessions', { keyPath: 'id' })
          sessions.createIndex('by-profile', 'profileId')
          sessions.createIndex('by-completed', 'completedAt')
          database.createObjectStore('settings', { keyPath: 'id' })
          const achievements = database.createObjectStore('achievements', { keyPath: 'id' })
          achievements.createIndex('by-profile', 'profileId')
          database.createObjectStore('appMeta', { keyPath: 'id' })
        }
        // Versions 2 and 3 add value fields only. Version 4 adds an isolated
        // module store, so existing vocabulary and session records stay intact.
        if (oldVersion < 4) {
          database.createObjectStore('moduleProgress', { keyPath: 'profileId' })
        }
      },
      blocked() { window.dispatchEvent(new CustomEvent('quest-db-blocked')) },
    })
  }
  return databasePromise
}

function normalizeProgress(value: WordProgress): WordProgress {
  return {
    ...value,
    recentResults: Array.isArray(value.recentResults) ? value.recentResults : [],
    hintCount: value.hintCount ?? 0,
    retryCorrectCount: value.retryCorrectCount ?? 0,
    skillPerformance: value.skillPerformance ?? {},
  }
}

function normalizeSession(value: LearningSession): LearningSession {
  return {
    ...value,
    hintCount: value.hintCount ?? 0,
    retryCorrectCount: value.retryCorrectCount ?? 0,
    questionTypeCounts: value.questionTypeCounts ?? {},
    skillScores: value.skillScores ?? {},
    listeningSummary: value.listeningSummary ?? { playCount: 0, replayCount: 0, rateChangeCount: 0, slowedAnswerCount: 0 },
    listeningAnswers: Array.isArray(value.listeningAnswers) ? value.listeningAnswers : [],
  }
}

async function migrateCurrentRecords(database: IDBPDatabase<QuestDatabase>): Promise<AppSettings> {
  const transaction = database.transaction(['profiles', 'settings', 'wordProgress', 'sessions', 'appMeta', 'moduleProgress'], 'readwrite')
  const profileStore = transaction.objectStore('profiles')
  for (const profile of await profileStore.getAll()) await profileStore.put(normalizeProfile(profile))
  const settingsStore = transaction.objectStore('settings')
  const settings = normalizeSettings((await settingsStore.get('global')) ?? {}, APP_CONFIG.schemaVersion)
  await settingsStore.put(settings)
  const progressStore = transaction.objectStore('wordProgress')
  for (const item of await progressStore.getAll()) await progressStore.put(normalizeProgress(item))
  const sessionStore = transaction.objectStore('sessions')
  for (const item of await sessionStore.getAll()) await sessionStore.put(normalizeSession(item))
  const moduleStore = transaction.objectStore('moduleProgress')
  for (const item of await moduleStore.getAll()) await moduleStore.put(normalizeModuleProgress(item))
  await transaction.objectStore('appMeta').put({ id: 'meta', schemaVersion: APP_CONFIG.schemaVersion, updatedAt: new Date().toISOString() })
  await transaction.done
  return settings
}

export async function initializeDatabase(): Promise<AppSettings> {
  return migrateCurrentRecords(await getDatabase())
}

export async function getSettings(): Promise<AppSettings> {
  const database = await getDatabase()
  return normalizeSettings((await database.get('settings', 'global')) ?? {}, APP_CONFIG.schemaVersion)
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const database = await getDatabase()
  await database.put('settings', normalizeSettings(settings, APP_CONFIG.schemaVersion))
}

export async function getProfiles(): Promise<Profile[]> {
  const database = await getDatabase()
  return (await database.getAllFromIndex('profiles', 'by-created')).map(normalizeProfile).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function createProfile(input: { nickname: string; avatar: Avatar; grade: number }): Promise<Profile> {
  const errors = validateProfileInput(input)
  if (errors.length) throw new Error(errors[0])
  const database = await getDatabase()
  if ((await database.count('profiles')) >= APP_CONFIG.maxProfiles) throw new Error(`同一裝置最多建立 ${APP_CONFIG.maxProfiles} 位學生。`)
  const profile = normalizeProfile({
    id: crypto.randomUUID(), nickname: input.nickname.trim(), avatar: input.avatar, grade: input.grade,
    createdAt: new Date().toISOString(), stars: 0, coins: 0, petExperience: 0,
  } as Profile)
  await database.put('profiles', profile)
  return profile
}

export async function updateProfile(profile: Profile): Promise<void> {
  const errors = validateProfileInput(profile)
  if (errors.length) throw new Error(errors[0])
  const database = await getDatabase()
  await database.put('profiles', normalizeProfile(profile))
}

export async function getProgress(profileId: string): Promise<WordProgress[]> {
  const database = await getDatabase()
  return (await database.getAllFromIndex('wordProgress', 'by-profile', profileId)).map(normalizeProgress)
}

export interface ModulePracticeInput {
  module: 'alphabet' | 'phonics'
  activityType: ModuleActivityType
  itemIds: string[]
  correctCount: number
  questionCount: number
  durationSeconds: number
  completedAt?: string
}

export async function getModuleProgress(profileId: string): Promise<ModuleProgress> {
  const database = await getDatabase()
  return normalizeModuleProgress(await database.get('moduleProgress', profileId) ?? emptyModuleProgress(profileId))
}

export async function saveModuleProgress(progress: ModuleProgress): Promise<void> {
  const database = await getDatabase()
  await database.put('moduleProgress', normalizeModuleProgress(progress))
}

export async function recordModulePractice(profileId: string, input: ModulePracticeInput): Promise<ModuleProgress> {
  const current = await getModuleProgress(profileId)
  const record: ModulePracticeRecord = {
    id: crypto.randomUUID(),
    profileId,
    module: input.module,
    activityType: input.activityType,
    itemIds: [...new Set(input.itemIds)],
    correctCount: Math.max(0, Math.min(input.questionCount, input.correctCount)),
    questionCount: Math.max(1, input.questionCount),
    durationSeconds: Math.max(1, Math.round(input.durationSeconds)),
    completedAt: input.completedAt ?? new Date().toISOString(),
  }
  let updated = withPracticeRecord(current, record)
  for (const itemId of record.itemIds) updated = ensureReviewItem(updated, record.module, itemId)
  await saveModuleProgress(updated)
  return updated
}


export async function recordVocabularyQuizQuestion(profileId: string, input: VocabularyQuestionProgressInput, sessionCompleted = false): Promise<ModuleProgress> {
  const current = await getModuleProgress(profileId)
  const updated = ensureReviewItem(updateVocabularyQuestionProgress(current, input), 'vocabulary', input.wordId)
  const completed = sessionCompleted ? normalizeModuleProgress({ ...updated, vocabularyQuizAttempts: updated.vocabularyQuizAttempts + 1, vocabularyQuizSessionsCompleted: updated.vocabularyQuizSessionsCompleted + 1 }) : updated
  await saveModuleProgress(completed)
  return completed
}
export async function ensureVocabularyReviewItems(profileId: string, vocabularyIds: string[]): Promise<ModuleProgress> {
  let updated = await getModuleProgress(profileId)
  for (const vocabularyId of vocabularyIds) updated = ensureReviewItem(updated, 'vocabulary', vocabularyId)
  await saveModuleProgress(updated)
  return updated
}
export async function recordStagedReviewResult(profileId: string, itemId: string, result: ReviewResult, firstTry: boolean, sessionCompleted = false): Promise<ModuleProgress> {
  const current = await getModuleProgress(profileId)
  const updated = applyReviewResult(current, itemId, result, firstTry, new Date().toISOString(), sessionCompleted)
  await saveModuleProgress(updated)
  return updated
}
export async function completeAlphabetLetter(profileId: string, letterId: string): Promise<ModuleProgress> {
  const current = await getModuleProgress(profileId)
  const updated = normalizeModuleProgress({
    ...current,
    alphabetLettersCompleted: [...new Set([...current.alphabetLettersCompleted, letterId])],
    alphabetMastery: { ...current.alphabetMastery, [letterId]: Math.max(50, current.alphabetMastery[letterId] ?? 0) },
    lastAlphabetPracticeAt: new Date().toISOString(),
  })
  await saveModuleProgress(updated)
  return updated
}

export async function completePhonicsLesson(profileId: string, lessonId: string, soundIds: string[]): Promise<ModuleProgress> {
  const current = await getModuleProgress(profileId)
  const mastery = { ...current.phonicsSoundMastery }
  for (const soundId of soundIds) mastery[soundId] = Math.max(50, mastery[soundId] ?? 0)
  const updated = normalizeModuleProgress({
    ...current,
    phonicsLessonsCompleted: [...new Set([...current.phonicsLessonsCompleted, lessonId])],
    phonicsSoundMastery: mastery,
    lastPhonicsPracticeAt: new Date().toISOString(),
  })
  await saveModuleProgress(updated)
  return updated
}
function updateSkillPerformance(progress: WordProgress, skillArea: SkillArea | undefined, correct: boolean, responseMs: number): WordProgress['skillPerformance'] {
  if (!skillArea) return progress.skillPerformance ?? {}
  const current = progress.skillPerformance?.[skillArea] ?? { attempts: 0, correct: 0, totalResponseMs: 0 }
  return {
    ...progress.skillPerformance,
    [skillArea]: { attempts: current.attempts + 1, correct: current.correct + (correct ? 1 : 0), totalResponseMs: current.totalResponseMs + responseMs },
  }
}

export async function recordWordAnswer(
  profileId: string,
  vocabularyId: string,
  correct: boolean,
  now = new Date().toISOString(),
  details: Pick<AnswerRecord, 'firstTry' | 'hintsUsed' | 'responseMs' | 'skillArea'> = {},
): Promise<WordProgress> {
  const database = await getDatabase()
  const existing = normalizeProgress(await database.get('wordProgress', [profileId, vocabularyId]) ?? initialWordProgress(profileId, vocabularyId))
  const hintsUsed = Math.max(0, details.hintsUsed ?? 0)
  const firstTry = details.firstTry !== false
  const updated = applyAnswer(existing, correct, now)
  if (correct && (hintsUsed > 0 || !firstTry)) {
    updated.box = existing.box
    updated.consecutiveCorrect = existing.consecutiveCorrect
    updated.masteredAt = existing.masteredAt
  }
  const normalized: WordProgress = {
    ...updated,
    hintCount: (existing.hintCount ?? 0) + hintsUsed,
    retryCorrectCount: (existing.retryCorrectCount ?? 0) + (correct && !firstTry ? 1 : 0),
    skillPerformance: updateSkillPerformance(existing, details.skillArea, correct, Math.max(0, details.responseMs ?? 0)),
  }
  await database.put('wordProgress', normalized)
  return normalized
}

export async function saveSession(session: LearningSession): Promise<void> {
  const database = await getDatabase()
  const transaction = database.transaction(['sessions', 'profiles', 'appMeta'], 'readwrite')
  await transaction.objectStore('sessions').put(normalizeSession(session))
  const profile = await transaction.objectStore('profiles').get(session.profileId)
  if (profile) {
    await transaction.objectStore('profiles').put(normalizeProfile({
      ...profile,
      stars: profile.stars + session.stars,
      coins: profile.coins + session.coins,
      petExperience: profile.petExperience + session.correctCount * 2,
    }))
  }
  await transaction.objectStore('appMeta').put({ id: 'meta', schemaVersion: APP_CONFIG.schemaVersion, updatedAt: new Date().toISOString() })
  await transaction.done
}

export async function getSessions(profileId?: string): Promise<LearningSession[]> {
  const database = await getDatabase()
  const sessions = profileId ? await database.getAllFromIndex('sessions', 'by-profile', profileId) : await database.getAll('sessions')
  return sessions.map(normalizeSession).sort((a, b) => b.completedAt.localeCompare(a.completedAt))
}

export async function resetProfileProgress(profileId: string): Promise<void> {
  const database = await getDatabase()
  const transaction = database.transaction(['wordProgress', 'sessions', 'achievements', 'profiles', 'moduleProgress'], 'readwrite')
  const progressKeys = await transaction.objectStore('wordProgress').index('by-profile').getAllKeys(profileId)
  const sessionKeys = await transaction.objectStore('sessions').index('by-profile').getAllKeys(profileId)
  const achievementKeys = await transaction.objectStore('achievements').index('by-profile').getAllKeys(profileId)
  await Promise.all(progressKeys.map((key) => transaction.objectStore('wordProgress').delete(key)))
  await Promise.all(sessionKeys.map((key) => transaction.objectStore('sessions').delete(key)))
  await Promise.all(achievementKeys.map((key) => transaction.objectStore('achievements').delete(key)))
  const profile = await transaction.objectStore('profiles').get(profileId)
  await transaction.objectStore('moduleProgress').delete(profileId)
  if (profile) await transaction.objectStore('profiles').put(normalizeProfile({ ...profile, stars: 0, coins: 0, petExperience: 0 }))
  await transaction.done
}

export async function exportDatabase(): Promise<BackupPayload> {
  const database = await getDatabase()
  const transaction = database.transaction(['profiles', 'wordProgress', 'sessions', 'settings', 'achievements', 'appMeta', 'moduleProgress'])
  const [profiles, wordProgress, sessions, settings, achievements, appMeta, moduleProgress] = await Promise.all([
    transaction.objectStore('profiles').getAll(), transaction.objectStore('wordProgress').getAll(), transaction.objectStore('sessions').getAll(),
    transaction.objectStore('settings').getAll(), transaction.objectStore('achievements').getAll(), transaction.objectStore('appMeta').getAll(),
    transaction.objectStore('moduleProgress').getAll(),
  ])
  await transaction.done
  return {
    schemaVersion: APP_CONFIG.schemaVersion, exportedAt: new Date().toISOString(), profiles: profiles.map(normalizeProfile),
    wordProgress: wordProgress.map(normalizeProgress), sessions: sessions.map(normalizeSession),
    settings: settings.map((item) => normalizeSettings(item, APP_CONFIG.schemaVersion)), achievements, appMeta, moduleProgress: moduleProgress.map(normalizeModuleProgress),
  }
}

export async function importDatabase(payload: BackupPayload): Promise<void> {
  const database = await getDatabase()
  const currentBackup = await exportDatabase()
  try { sessionStorage.setItem('english-quest-pre-import-backup', JSON.stringify(currentBackup)) } catch { /* Atomic transaction remains the fallback. */ }
  const storeNames = ['profiles', 'wordProgress', 'sessions', 'settings', 'achievements', 'appMeta', 'moduleProgress'] as const
  const transaction = database.transaction([...storeNames], 'readwrite')
  for (const name of storeNames) await transaction.objectStore(name).clear()
  for (const value of payload.profiles) await transaction.objectStore('profiles').put(normalizeProfile(value))
  for (const value of payload.wordProgress) await transaction.objectStore('wordProgress').put(normalizeProgress(value))
  for (const value of payload.sessions) await transaction.objectStore('sessions').put(normalizeSession(value))
  const importedSettings = payload.settings[0] ? normalizeSettings(payload.settings[0], APP_CONFIG.schemaVersion) : DEFAULT_SETTINGS
  await transaction.objectStore('settings').put(importedSettings)
  for (const value of payload.achievements) await transaction.objectStore('achievements').put(value)
  await transaction.objectStore('appMeta').put({ id: 'meta', schemaVersion: APP_CONFIG.schemaVersion, updatedAt: new Date().toISOString() })
  for (const value of payload.moduleProgress ?? []) await transaction.objectStore('moduleProgress').put(normalizeModuleProgress(value))
  await transaction.done
}

export async function clearDatabaseForTests(): Promise<void> {
  const database = await getDatabase()
  const storeNames = ['profiles', 'wordProgress', 'sessions', 'settings', 'achievements', 'appMeta', 'moduleProgress'] as const
  const transaction = database.transaction([...storeNames], 'readwrite')
  await Promise.all(storeNames.map((name) => transaction.objectStore(name).clear()))
  await transaction.done
}
