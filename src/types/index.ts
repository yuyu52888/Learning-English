export type GradeBand = 'A' | 'B' | 'C'
export type PartOfSpeech = 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'phrase' | 'other'
export type Avatar = 'fox' | 'owl' | 'cat' | 'dog' | 'rabbit' | 'bear'
export type LearningMode = '課程' | '複習' | '測驗' | '情境' | '遊戲' | '字母' | '自然發音'
/** Kept for schema-1/2 backup compatibility. */
export type LearningSupportMode = 'english-first' | 'bilingual' | 'beginner'
export type TranslationDisplayMode = 'bilingual' | 'english-then-chinese' | 'english-challenge'
export type SpeechRate = 0.3 | 0.4 | 0.5 | 0.7 | 0.9 | 1
export type SpeechLocale = 'en-US' | 'en-GB' | 'en-AU'
export type VoiceSelectionMode = 'auto' | 'manual'
export type SpeechSourceType = 'vocabulary' | 'example' | 'dialogue' | 'dialogueChoice' | 'listeningQuestion' | 'answerFeedback' | 'instruction' | 'settingsTest'
export type ExampleDifficulty = 1 | 2 | 3
export type SkillArea = 'vocabulary' | 'image' | 'listening' | 'sentence' | 'dialogue'
export type VisualType = 'object' | 'place' | 'person' | 'action' | 'emotion' | 'group' | 'concept' | 'scene'

export type AlphabetActivityType = 'uppercase-lowercase' | 'listen-letter' | 'letter-picture' | 'find-letter' | 'letter-order' | 'tracing'
export type PhonicsActivityType = 'sound-picture' | 'same-initial' | 'short-vowel-sort' | 'cvc-spell' | 'picture-spelling' | 'listen-word' | 'q-mission'
export type ModuleActivityType = AlphabetActivityType | PhonicsActivityType

export interface LearningImageAsset {
  assetId: string
  alt: string
  visualType: VisualType
  glyph: string
  palette: 'green' | 'yellow' | 'blue' | 'orange' | 'purple'
}

export interface AlphabetExample {
  id: string
  word: string
  meaningZhTw: string
  imageAsset: LearningImageAsset
  audioText: string
  wordAudioPath?: string
  sentenceAudioPath?: string
  sentenceEn: string
  sentenceZhTw: string
  soundPosition: 'initial' | 'middle' | 'final'
  visualType: VisualType
  pronunciation: WordPronunciation
}

export interface AlphabetLetter {
  id: string
  uppercase: string
  lowercase: string
  letterName: string
  letterNameAudioText: string
  audioAssetPath?: string
  primarySoundId: string
  additionalSoundIds: string[]
  explanationZhTw: string
  soundTipZhTw: string
  soundAudioText: string
  examples: AlphabetExample[]
  imageAsset: LearningImageAsset
  strokeGuide: string[]
  difficulty: 1 | 2 | 3
  lessonOrder: number
  pronunciation: WordPronunciation
}

export type PhonicsCategory = 'concept' | 'consonant' | 'short-vowel' | 'initial-sound' | 'cvc' | 'listening'

export interface PhonicsSound {
  id: string
  titleEn: string
  titleZhTw: string
  category: PhonicsCategory
  letterIds: string[]
  explanationZhTw: string
  audioText: string
  phonemeAudioPath?: string
  exampleWordIds: string[]
  mouthTipZhTw: string
  difficulty: 1 | 2 | 3
  kkSymbol?: string
  kkExample?: string
  kkDescriptionZhTw?: string
  soundCategory?: 'consonant' | 'short-vowel'
}

export interface PhonicsLesson {
  id: string
  titleEn: string
  titleZhTw: string
  stage: 1 | 2 | 3 | 4 | 5 | 6
  soundIds: string[]
  activityTypes: PhonicsActivityType[]
  prerequisites: string[]
  learningGoals: string[]
  reward: { stars: number; coins: number }
  estimatedMinutes: number
}

export interface CvcWord {
  id: string
  word: string
  letters: [string, string, string]
  meaningZhTw: string
  imageAsset: LearningImageAsset
  sentenceEn: string
  sentenceZhTw: string
  wordAudioPath?: string
  sentenceAudioPath?: string
  pronunciation: WordPronunciation
}

export interface WordPronunciation {
  locale: 'en-US' | 'en-GB' | 'en-AU'
  kk: string
  syllables?: string[]
  stress?: string
  notesZhTw?: string
  audioAssetPath?: string
}

export interface ModulePracticeRecord {
  id: string
  profileId: string
  module: 'alphabet' | 'phonics'
  activityType: ModuleActivityType
  itemIds: string[]
  correctCount: number
  questionCount: number
  durationSeconds: number
  completedAt: string
}

export interface VocabularyWordStat {
  wordId: string
  attempts: number
  correct: number
  firstTryCorrect: number
  spellingAttempts: number
  spellingCorrect: number
  speechAttempts: number
  speechCorrect: number
  hintCount: number
  recentWrongCount: number
  weaknessScore: number
  lastPracticedAt: string | null
}

export type ReviewDomain = 'alphabet' | 'phonics' | 'vocabulary' | 'cvc' | 'sentence'
export type ReviewResult = 'correct' | 'incorrect' | 'hinted'
export interface ReviewItem { id: string; studentId: string; domain: ReviewDomain; sourceId: string; skillTags: string[]; dueAt: string; lastReviewedAt: string | null; intervalDays: number; successStreak: number; failureCount: number; recentWrongCount: number; weaknessScore: number; lastResult: ReviewResult | null; createdAt: string; updatedAt: string }
export interface ReviewDomainStat { attempts: number; correct: number; firstTryCorrect: number; hintedCorrect: number; incorrect: number; lastReviewedAt: string | null }
export interface ModuleProgress {
  profileId: string
  alphabetLettersCompleted: string[]
  alphabetMastery: Record<string, number>
  alphabetPracticeCounts: Record<string, number>
  uppercaseAccuracy: number
  lowercaseAccuracy: number
  letterListeningAccuracy: number
  phonicsLessonsCompleted: string[]
  phonicsSoundMastery: Record<string, number>
  shortVowelAccuracy: number
  initialSoundAccuracy: number
  cvcBlendingAccuracy: number
  phonicsPracticeMinutes: number
  vocabularyQuizAttempts: number
  vocabularyQuizSessionsCompleted: number
  vocabularyQuizQuestionsAnswered: number
  vocabularyQuizCorrect: number
  vocabularyQuizFirstTryCorrect: number
  vocabularySpellingAttempts: number
  vocabularySpellingCorrect: number
  vocabularySpeechAttempts: number
  vocabularySpeechCorrect: number
  vocabularyHintUsage: number
  vocabularyWordStats: Record<string, VocabularyWordStat>
  weakWords: string[]
  lastVocabularyQuizAt?: string
  reviewItems: ReviewItem[]
  reviewSessionsCompleted: number
  reviewQuestionsAnswered: number
  reviewCorrect: number
  reviewFirstTryCorrect: number
  reviewHintedCorrect: number
  reviewIncorrect: number
  reviewDomainStats: Record<ReviewDomain, ReviewDomainStat>
  reviewDueCount: number
  lastReviewedAt?: string
  nextReviewAt?: string
  reviewPracticeMinutes: number
  reviewStreakDays: number
  lastAlphabetPracticeAt?: string
  lastPhonicsPracticeAt?: string
  practiceHistory: ModulePracticeRecord[]
}

export type QuizType =
  | 'image-word'
  | 'listen-image'
  | 'listen-word'
  | 'word-image'
  | 'matching'
  | 'sentence-order'
  | 'sentence-fill'
  | 'scene-sentence'
  | 'natural-response'
  | 'image-true-false'
  | 'classify'
  | 'dialogue-choice'
  | 'image-sentence'
  | 'listen-scene'
  | 'misplaced-word'
  | 'drag-scene'
  | 'spelling'
  | 'scene-command'

export interface VocabularyExample {
  id: string
  text: string
  vocabularyId: string
  context: string
  difficulty: ExampleDifficulty
  zhTW: string
  sceneId?: string
  audioText: string
  sentenceAudioPath?: string
}

export interface VocabularyVisual {
  kind: 'svg' | 'emoji' | 'shape'
  value: string
  alt: string
  assetId: string
  visualType: VisualType
  composition: string
  fallback: string
  assetPath?: string
}

export interface VocabularyItem {
  id: string
  word: string
  /** Version-1 display field retained for import/component compatibility. */
  zhTW: string
  primaryMeaningZhTw: string
  alternativeMeaningsZhTw: string[]
  contextMeaningZhTw: string
  gradeBand: GradeBand
  themeId: string
  partOfSpeech: PartOfSpeech
  article?: 'a' | 'an' | 'the'
  plural?: string
  commonShortForm?: string
  visual: VocabularyVisual
  exampleEn: string
  exampleZhTW: string
  examples: VocabularyExample[]
  audioSrc?: string
  wordAudioPath?: string
  sentenceAudioPath?: string
  tags: string[]
}

export interface Theme {
  id: string
  titleZhTW: string
  titleEn: string
  icon: string
  regionId: string
}

export interface SceneItem {
  id: string
  vocabularyId: string
  xPercent: number
  yPercent: number
  widthPercent: number
  heightPercent: number
}

export interface LearningScene {
  id: string
  titleZhTW: string
  titleEn: string
  description: string
  regionId: string
  gradeBands: GradeBand[]
  backgroundAsset: string
  vocabularyIds: string[]
  interactiveItems: SceneItem[]
}

export type CharacterId = 'mia' | 'leo' | 'amy' | 'ben' | 'parent' | 'teacher' | 'classmate' | 'shopkeeper' | 'doctor'
export type CharacterMood = 'happy' | 'thinking' | 'surprised' | 'encouraging' | 'speaking' | 'waiting' | 'correct' | 'retry'

export interface ScenarioChoice {
  id: string
  textEn: string
  textZhTw: string
  /** Compatibility aliases for version-2 callers. */
  text: string
  correct: boolean
  feedbackEn: string
  feedbackZhTw: string
  feedback: string
  nextStepId?: string
}

export interface DialogueStep {
  id: string
  stepId: string
  speakerId: CharacterId
  emotion: CharacterMood
  textEn: string
  textZhTw: string
  /** Compatibility alias for version-2 callers. */
  text: string
  audioText: string
  audioAssetPath?: string
  choices: ScenarioChoice[]
  correctChoiceIds: string[]
  optionalHint?: string
  optionalHintZhTw?: string
}

export interface DialogueScenario {
  scenarioId: string
  title: string
  location: string
  difficulty: ExampleDifficulty
  characters: CharacterId[]
  backgroundAsset: string
  learningGoals: string[]
  vocabularyIds: string[]
  dialogueSteps: DialogueStep[]
  startStepId: string
  reward: { stars: number; coins: number; badge: string }
  usefulPatterns: string[]
}

export interface Profile {
  id: string
  nickname: string
  avatar: Avatar
  grade: number
  translationDisplayMode: TranslationDisplayMode
  createdAt: string
  stars: number
  coins: number
  petExperience: number
}

export interface SkillPerformance {
  attempts: number
  correct: number
  totalResponseMs: number
}

export interface WordProgress {
  profileId: string
  vocabularyId: string
  box: 1 | 2 | 3 | 4 | 5
  correctCount: number
  wrongCount: number
  consecutiveCorrect: number
  recentResults: boolean[]
  hintCount?: number
  retryCorrectCount?: number
  skillPerformance?: Partial<Record<SkillArea, SkillPerformance>>
  lastSeenAt?: string
  nextReviewAt?: string
  masteredAt?: string
}

export interface ListeningSummary {
  playCount: number
  replayCount: number
  rateChangeCount: number
  slowedAnswerCount: number
}

export interface ListeningAnswerDetail {
  vocabularyId: string
  speechRate: SpeechRate
  playCount: number
  replayCount: number
  changedRateDuringQuestion: boolean
  answerCorrect: boolean
  responseTime: number
  hintUsed: number
}

export interface LearningSession {
  id: string
  profileId: string
  startedAt: string
  completedAt: string
  mode: LearningMode
  themeId: string
  questionCount: number
  correctCount: number
  durationSeconds: number
  newWords: number
  reviewWords: number
  stars: number
  coins: number
  vocabularyIds: string[]
  wrongVocabularyIds: string[]
  hintCount?: number
  retryCorrectCount?: number
  questionTypeCounts?: Partial<Record<QuizType, number>>
  skillScores?: Partial<Record<SkillArea, number>>
  listeningSummary?: ListeningSummary
  listeningAnswers?: ListeningAnswerDetail[]
  scenarioId?: string
}

export interface AppSettings {
  id: 'global'
  schemaVersion: number
  activeProfileId?: string
  speechLocale: SpeechLocale
  speechRate: SpeechRate
  speechVolume: number
  voiceSelectionMode: VoiceSelectionMode
  selectedEnglishVoiceId?: string
  selectedEnglishVoiceName?: string
  selectedEnglishVoiceLang?: string
  speechEnabled: boolean
  kkDisplayEnabled: boolean
  /** Version-1/2 global mode retained while profile mode is authoritative. */
  learningSupportMode: LearningSupportMode
  largerText: boolean
  reducedMotion: boolean
  restReminder: boolean
  challengeTimer: boolean
  parentPin?: string
  onboardingComplete: boolean
}

export interface AchievementRecord {
  id: string
  profileId: string
  achievementId: string
  unlockedAt: string
}

export interface AppMeta {
  id: 'meta'
  schemaVersion: number
  updatedAt: string
}

export interface TextChoice {
  id: string
  text: string
  zhTW?: string
  correct: boolean
  audioText?: string
}

export interface QuizQuestion {
  id: string
  type: QuizType
  vocabularyId: string
  prompt: string
  optionIds: string[]
  textChoices?: TextChoice[]
  tokens?: string[]
  correctTokens?: string[]
  categories?: string[]
  correctCategory?: string
  statementMatches?: boolean
  misplacedIndex?: number
  audioText?: string
  sceneId?: string
  skillArea?: SkillArea
}

export interface AnswerRecord {
  vocabularyId: string
  correct: boolean
  firstTry?: boolean
  hintsUsed?: number
  responseMs?: number
  questionType?: QuizType
  skillArea?: SkillArea
  speechRate?: SpeechRate
  playCount?: number
  replayCount?: number
  changedRateDuringQuestion?: boolean
}

export interface BackupPayload {
  schemaVersion: number
  exportedAt: string
  profiles: Profile[]
  wordProgress: WordProgress[]
  sessions: LearningSession[]
  settings: AppSettings[]
  achievements: AchievementRecord[]
  appMeta: AppMeta[]
  moduleProgress?: ModuleProgress[]
}
