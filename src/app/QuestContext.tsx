import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AnswerRecord, AppSettings, Avatar, BackupPayload, LearningMode, LearningSession, ModuleProgress, Profile, QuizType, ReviewResult, SkillArea, WordProgress } from '../types'
import {
  completeAlphabetLetter as persistAlphabetLetter, completePhonicsLesson as persistPhonicsLesson, createProfile, DEFAULT_SETTINGS,
  ensureVocabularyReviewItems, exportDatabase, getModuleProgress, getProfiles, getProgress, getSessions, getSettings, importDatabase, initializeDatabase,
  recordModulePractice as persistModulePractice, recordStagedReviewResult as persistStagedReviewResult, recordVocabularyQuizQuestion as persistVocabularyQuizQuestion, recordWordAnswer, resetProfileProgress, saveSession, saveSettings, updateProfile, type ModulePracticeInput,
} from '../lib/db'

import { setDefaultSpeechRate } from '../lib/speech'
import { emptyModuleProgress, type VocabularyQuestionProgressInput } from '../lib/moduleProgress'
interface CompleteActivityInput {
  mode: LearningMode
  themeId: string
  answers: AnswerRecord[]
  vocabularyIds: string[]
  startedAt: string
  scenarioId?: string
}

interface QuestContextValue {
  loading: boolean
  error?: string
  profiles: Profile[]
  activeProfile?: Profile
  settings: AppSettings
  progress: WordProgress[]
  moduleProgress: ModuleProgress
  sessions: LearningSession[]
  finishOnboarding: (input: { nickname: string; avatar: Avatar; grade: number }) => Promise<void>
  addProfile: (input: { nickname: string; avatar: Avatar; grade: number }) => Promise<void>
  switchProfile: (id: string) => Promise<void>
  updateActiveProfile: (profile: Profile) => Promise<void>
  updateSettings: (settings: AppSettings) => Promise<void>
  completeActivity: (input: CompleteActivityInput) => Promise<LearningSession>
  resetActiveProgress: () => Promise<void>
  recordModulePractice: (input: ModulePracticeInput) => Promise<void>
  recordVocabularyQuizQuestion: (input: VocabularyQuestionProgressInput, sessionCompleted?: boolean) => Promise<void>
  recordStagedReviewResult: (itemId: string, result: ReviewResult, firstTry: boolean, sessionCompleted?: boolean) => Promise<void>
  completeAlphabetLetter: (letterId: string) => Promise<void>
  completePhonicsLesson: (lessonId: string, soundIds: string[]) => Promise<void>
  makeBackup: () => Promise<BackupPayload>
  restoreBackup: (payload: BackupPayload) => Promise<void>
  refresh: () => Promise<void>
}

const QuestContext = createContext<QuestContextValue | undefined>(undefined)

function countByQuestionType(answers: AnswerRecord[]): Partial<Record<QuizType, number>> {
  return answers.reduce<Partial<Record<QuizType, number>>>((result, answer) => {
    if (answer.questionType) result[answer.questionType] = (result[answer.questionType] ?? 0) + 1
    return result
  }, {})
}

function skillScores(answers: AnswerRecord[]): Partial<Record<SkillArea, number>> {
  const areas: SkillArea[] = ['vocabulary', 'image', 'listening', 'sentence', 'dialogue']
  return Object.fromEntries(areas.flatMap((area) => {
    const relevant = answers.filter((answer) => answer.skillArea === area)
    if (!relevant.length) return []
    const score = relevant.reduce((sum, answer) => sum + (answer.correct ? Math.max(0.35, 1 - (answer.hintsUsed ?? 0) * 0.25 - (answer.firstTry === false ? 0.25 : 0)) : 0), 0)
    return [[area, Math.round(score / relevant.length * 100)]]
  }))
}

export function QuestProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [activeProfile, setActiveProfile] = useState<Profile>()
  const [settings, setSettingsState] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [progress, setProgress] = useState<WordProgress[]>([])
  const [sessions, setSessions] = useState<LearningSession[]>([])
  const [moduleProgress, setModuleProgress] = useState<ModuleProgress>(() => emptyModuleProgress(''))

  const loadForProfile = useCallback(async (profile?: Profile) => {
    setActiveProfile(profile)
    if (!profile) { setProgress([]); setSessions([]); setModuleProgress(emptyModuleProgress('')); return }
    const [nextProgress, nextSessions, nextModuleProgress] = await Promise.all([getProgress(profile.id), getSessions(profile.id), getModuleProgress(profile.id)])
    setProgress(nextProgress); setModuleProgress(nextModuleProgress)
    setSessions(nextSessions)
  }, [])

  const bootstrap = useCallback(async () => {
    setLoading(true)
    setError(undefined)
    try {
      await initializeDatabase()
      const [nextProfiles, nextSettings] = await Promise.all([getProfiles(), getSettings()])
      setProfiles(nextProfiles)
      setSettingsState(nextSettings)
      const selected = nextProfiles.find((profile) => profile.id === nextSettings.activeProfileId) ?? nextProfiles[0]
      await loadForProfile(selected)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '無法讀取本機學習資料。')
    } finally { setLoading(false) }
  }, [loadForProfile])

  useEffect(() => { void bootstrap() }, [bootstrap])
  useEffect(() => { setDefaultSpeechRate(settings.speechRate) }, [settings.speechRate])

  const persistActiveProfile = useCallback(async (profile: Profile, onboardingComplete = settings.onboardingComplete) => {
    const nextSettings = { ...settings, activeProfileId: profile.id, onboardingComplete }
    await saveSettings(nextSettings)
    setSettingsState(nextSettings)
    const nextProfiles = await getProfiles()
    setProfiles(nextProfiles)
    await loadForProfile(nextProfiles.find((item) => item.id === profile.id))
  }, [loadForProfile, settings])

  const addProfile = useCallback(async (input: { nickname: string; avatar: Avatar; grade: number }) => {
    const profile = await createProfile(input)
    await persistActiveProfile(profile, true)
  }, [persistActiveProfile])

  const switchProfile = useCallback(async (id: string) => {
    const profile = profiles.find((item) => item.id === id)
    if (!profile) return
    const nextSettings = { ...settings, activeProfileId: id }
    await saveSettings(nextSettings)
    setSettingsState(nextSettings)
    await loadForProfile(profile)
  }, [loadForProfile, profiles, settings])

  const updateActiveProfile = useCallback(async (profile: Profile) => {
    await updateProfile(profile)
    const nextProfiles = await getProfiles()
    setProfiles(nextProfiles)
    setActiveProfile(nextProfiles.find((item) => item.id === profile.id))
  }, [])

  const updateSettingsValue = useCallback(async (nextSettings: AppSettings) => {
    setSettingsState(nextSettings)
    setDefaultSpeechRate(nextSettings.speechRate)
    await saveSettings(nextSettings)
    setSettingsState(await getSettings())
  }, [])

  const completeActivity = useCallback(async (input: CompleteActivityInput) => {
    if (!activeProfile) throw new Error('請先建立學生檔案。')
    await Promise.all(input.answers.map((answer) => recordWordAnswer(
      activeProfile.id, answer.vocabularyId, answer.correct, new Date().toISOString(), answer,
    )))
    setModuleProgress(await ensureVocabularyReviewItems(activeProfile.id, input.vocabularyIds))
    const completedAt = new Date().toISOString()
    const correctCount = input.answers.filter((answer) => answer.correct).length
    const hintCount = input.answers.reduce((sum, answer) => sum + Math.max(0, answer.hintsUsed ?? 0), 0)
    const retryCorrectCount = input.answers.filter((answer) => answer.correct && answer.firstTry === false).length
    const rewardScore = input.answers.reduce((sum, answer) => {
      if (!answer.correct) return sum
      return sum + Math.max(0.35, 1 - (answer.hintsUsed ?? 0) * 0.25 - (answer.firstTry === false ? 0.25 : 0))
    }, 0)
    const existingIds = new Set(progress.map((item) => item.vocabularyId))
    const listeningAnswers = input.answers.filter((answer) => answer.skillArea === 'listening')
    const listeningSummary = {
      playCount: listeningAnswers.reduce((sum, answer) => sum + (answer.playCount ?? 0), 0),
      replayCount: listeningAnswers.reduce((sum, answer) => sum + (answer.replayCount ?? 0), 0),
      rateChangeCount: listeningAnswers.filter((answer) => answer.changedRateDuringQuestion).length,
      slowedAnswerCount: listeningAnswers.filter((answer) => answer.correct && (answer.speechRate ?? 1) < 0.9).length,
    }
    const listeningAnswerDetails = listeningAnswers.map((answer) => ({
      vocabularyId: answer.vocabularyId,
      speechRate: answer.speechRate ?? settings.speechRate,
      playCount: Math.max(0, answer.playCount ?? 0),
      replayCount: Math.max(0, answer.replayCount ?? 0),
      changedRateDuringQuestion: answer.changedRateDuringQuestion === true,
      answerCorrect: answer.correct,
      responseTime: Math.max(0, answer.responseMs ?? 0),
      hintUsed: Math.max(0, answer.hintsUsed ?? 0),
    }))
    const session: LearningSession = {
      id: crypto.randomUUID(), profileId: activeProfile.id, startedAt: input.startedAt, completedAt,
      mode: input.mode, themeId: input.themeId, questionCount: input.answers.length, correctCount,
      durationSeconds: Math.max(1, Math.round((Date.now() - new Date(input.startedAt).getTime()) / 1000)),
      newWords: input.vocabularyIds.filter((id) => !existingIds.has(id)).length,
      reviewWords: input.vocabularyIds.filter((id) => existingIds.has(id)).length,
      stars: Math.round(rewardScore), coins: Math.round(rewardScore * 2), vocabularyIds: [...new Set(input.vocabularyIds)],
      wrongVocabularyIds: [...new Set(input.answers.filter((answer) => !answer.correct).map((answer) => answer.vocabularyId))],
      hintCount, retryCorrectCount, questionTypeCounts: countByQuestionType(input.answers), skillScores: skillScores(input.answers),
      scenarioId: input.scenarioId,
      listeningSummary,
      listeningAnswers: listeningAnswerDetails,
    }
    await saveSession(session)
    const nextProfiles = await getProfiles()
    setProfiles(nextProfiles)
    await loadForProfile(nextProfiles.find((profile) => profile.id === activeProfile.id))
    return session
  }, [activeProfile, loadForProfile, progress, settings.speechRate])

  const resetActiveProgress = useCallback(async () => {
    if (!activeProfile) return
    await resetProfileProgress(activeProfile.id)
    const nextProfiles = await getProfiles()
    setProfiles(nextProfiles)
    await loadForProfile(nextProfiles.find((profile) => profile.id === activeProfile.id))
  }, [activeProfile, loadForProfile])

  const recordModulePractice = useCallback(async (input: ModulePracticeInput) => {
    if (!activeProfile) throw new Error('請先建立學生檔案。')
    setModuleProgress(await persistModulePractice(activeProfile.id, input))
  }, [activeProfile])

  const recordVocabularyQuizQuestion = useCallback(async (input: VocabularyQuestionProgressInput, sessionCompleted = false) => { if (!activeProfile) throw new Error('請先選擇學生。'); setModuleProgress(await persistVocabularyQuizQuestion(activeProfile.id, input, sessionCompleted)) }, [activeProfile])

  const recordStagedReviewResult = useCallback(async (itemId: string, result: ReviewResult, firstTry: boolean, sessionCompleted = false) => { if (!activeProfile) throw new Error('請先選擇學生。'); setModuleProgress(await persistStagedReviewResult(activeProfile.id, itemId, result, firstTry, sessionCompleted)) }, [activeProfile])

  const completeAlphabetLetter = useCallback(async (letterId: string) => {
    if (!activeProfile) throw new Error('請先建立學生檔案。')
    setModuleProgress(await persistAlphabetLetter(activeProfile.id, letterId))
  }, [activeProfile])

  const completePhonicsLesson = useCallback(async (lessonId: string, soundIds: string[]) => {
    if (!activeProfile) throw new Error('請先建立學生檔案。')
    setModuleProgress(await persistPhonicsLesson(activeProfile.id, lessonId, soundIds))
  }, [activeProfile])
  const makeBackup = useCallback(() => exportDatabase(), [])
  const restoreBackup = useCallback(async (payload: BackupPayload) => {
    await importDatabase(payload)
    const [nextProfiles, nextSettings] = await Promise.all([getProfiles(), getSettings()])
    setProfiles(nextProfiles)
    setSettingsState(nextSettings)
    const selected = nextProfiles.find((profile) => profile.id === nextSettings.activeProfileId) ?? nextProfiles[0]
    await loadForProfile(selected)
  }, [loadForProfile])

  const value = useMemo<QuestContextValue>(() => ({
    loading, error, profiles, activeProfile, settings, progress, sessions, moduleProgress, finishOnboarding: addProfile, addProfile,
    switchProfile, updateActiveProfile, updateSettings: updateSettingsValue, completeActivity,
    resetActiveProgress, recordModulePractice, recordVocabularyQuizQuestion, recordStagedReviewResult, completeAlphabetLetter, completePhonicsLesson, makeBackup, restoreBackup, refresh: bootstrap,
  }), [loading, error, profiles, activeProfile, settings, progress, sessions, moduleProgress, addProfile, switchProfile,
    updateActiveProfile, updateSettingsValue, completeActivity, resetActiveProgress, recordModulePractice, recordVocabularyQuizQuestion, recordStagedReviewResult, completeAlphabetLetter, completePhonicsLesson, makeBackup, restoreBackup, bootstrap])

  return <QuestContext.Provider value={value}>{children}</QuestContext.Provider>
}

export function useQuest(): QuestContextValue {
  const value = useContext(QuestContext)
  if (!value) throw new Error('useQuest 必須在 QuestProvider 內使用。')
  return value
}
