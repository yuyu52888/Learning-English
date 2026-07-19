import type { CharacterId, DialogueScenario, ExampleDifficulty } from '../../types'
import { translationsForScenario } from './translations'

export interface ScenarioStepSource {
  speakerId: CharacterId
  text: string
  correctReply: string
  distractors: [string, string]
  hint: string
}

export function buildScenario(source: {
  scenarioId: string
  title: string
  location: string
  difficulty: ExampleDifficulty
  characters: CharacterId[]
  backgroundAsset: string
  learningGoals: string[]
  vocabularyIds: string[]
  usefulPatterns: string[]
  steps: [ScenarioStepSource, ScenarioStepSource, ScenarioStepSource]
}): DialogueScenario {
  const translations = translationsForScenario(source.scenarioId)
  return {
    ...source,
    startStepId: `${source.scenarioId}-step-1`,
    reward: { stars: 3, coins: 6, badge: '對話小達人' },
    dialogueSteps: source.steps.map((step, index) => {
      const translation = translations[index]
      const stepId = `${source.scenarioId}-step-${index + 1}`
      const nextStepId = index + 1 < source.steps.length ? `${source.scenarioId}-step-${index + 2}` : undefined
      const correctId = `${stepId}-correct`
      const choice = (id: string, textEn: string, textZhTw: string, correct: boolean, feedbackEn: string, feedbackZhTw: string, next?: string) => ({
        id, textEn, textZhTw, text: textEn, correct, feedbackEn, feedbackZhTw, feedback: feedbackEn, nextStepId: next,
      })
      return {
        id: stepId,
        stepId,
        speakerId: step.speakerId,
        emotion: translation.emotion ?? 'speaking',
        textEn: step.text,
        textZhTw: translation.textZhTw,
        text: step.text,
        audioText: step.text,
        optionalHint: step.hint,
        optionalHintZhTw: translation.hintZhTw,
        correctChoiceIds: [correctId],
        choices: [
          choice(correctId, step.correctReply, translation.correctReplyZhTw, true, 'Great choice! That sounds natural.', '選得很好！這個回答很自然。', nextStepId),
          choice(`${stepId}-try-1`, step.distractors[0], translation.distractorZhTw[0], false, 'Good try. Listen to the question and choose the answer that fits.', '很好的嘗試。再聽一次問題，選擇最適合的回答。'),
          choice(`${stepId}-try-2`, step.distractors[1], translation.distractorZhTw[1], false, 'Almost. Look for the key words in the question.', '快答對了。找找問題裡的關鍵字。'),
        ],
      }
    }),
  }
}
