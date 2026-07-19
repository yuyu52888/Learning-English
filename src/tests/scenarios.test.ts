import { describe, expect, it } from 'vitest'
import { dialogueScenarios } from '../data/scenarios'

describe('情境對話資料', () => {
  it('至少提供 12 個完整情境且每個有 3 到 6 步', () => {
    expect(dialogueScenarios.length).toBeGreaterThanOrEqual(12)
    expect(new Set(dialogueScenarios.map((scenario) => scenario.scenarioId)).size).toBe(dialogueScenarios.length)
    for (const scenario of dialogueScenarios) {
      expect(scenario.dialogueSteps.length).toBeGreaterThanOrEqual(3)
      expect(scenario.dialogueSteps.length).toBeLessThanOrEqual(6)
    }
  })

  it('每一步都有語音、合法下一步、正確與錯誤回饋，且可走到完成', () => {
    for (const scenario of dialogueScenarios) {
      const steps = new Map(scenario.dialogueSteps.map((step) => [step.id, step]))
      let stepId: string | undefined = scenario.startStepId
      const visited = new Set<string>()
      while (stepId) {
        expect(visited.has(stepId), `${scenario.scenarioId} 出現循環`).toBe(false)
        visited.add(stepId)
        const step = steps.get(stepId)
        expect(step, `${scenario.scenarioId} 缺少 ${stepId}`).toBeDefined()
        expect(step?.audioText.trim()).not.toBe('')
        expect(step?.choices.some((choice) => choice.correct)).toBe(true)
        expect(step?.choices.some((choice) => !choice.correct)).toBe(true)
        expect(step?.choices.every((choice) => choice.feedback.trim().length > 0)).toBe(true)
        const correct = step?.choices.find((choice) => choice.correct)
        if (correct?.nextStepId) expect(steps.has(correct.nextStepId)).toBe(true)
        stepId = correct?.nextStepId
      }
      expect(visited.size).toBe(scenario.dialogueSteps.length)
    }
  })
})
