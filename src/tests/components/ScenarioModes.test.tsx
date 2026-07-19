import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { dialogueScenarios } from '../../data/scenarios'
import { ScenarioHub } from '../../features/learn/ScenarioHub'
import type { TranslationDisplayMode } from '../../types'

const quest = vi.hoisted(() => ({ mode: 'bilingual' as TranslationDisplayMode }))

vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({
    activeProfile: {
      id: 'p1', nickname: '小星', avatar: 'fox', grade: 3, translationDisplayMode: quest.mode,
      createdAt: '2026-07-19T00:00:00.000Z', stars: 0, coins: 0, petExperience: 0,
    },
    settings: {
      id: 'global', schemaVersion: 3, speechLocale: 'en-US', speechRate: 0.75, speechEnabled: true,
      learningSupportMode: 'english-first', largerText: false, reducedMotion: false, restReminder: true,
      challengeTimer: false, onboardingComplete: true,
    },
    updateSettings: vi.fn(() => Promise.resolve()),
    completeActivity: vi.fn(),
  }),
}))

async function openFirstScenario(mode: TranslationDisplayMode) {
  quest.mode = mode
  render(<ScenarioHub/>)
  await userEvent.click(screen.getByRole('button', { name: new RegExp(dialogueScenarios[0].title) }))
  return dialogueScenarios[0].dialogueSteps[0]
}

describe('每位學生的情境翻譯模式', () => {
  it('英中同步同時顯示英文與繁體中文', async () => {
    const step = await openFirstScenario('bilingual')
    expect(screen.getByText(step.textEn, { exact: true })).toBeVisible()
    expect(screen.getByText(step.textZhTw, { exact: true })).toBeVisible()
    expect(screen.getByText(step.choices[0].textZhTw, { exact: true })).toBeVisible()
  })

  it('先英後中在學生點擊後才顯示翻譯', async () => {
    const step = await openFirstScenario('english-then-chinese')
    expect(screen.queryByText(step.textZhTw, { exact: true })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '顯示中文' }))
    expect(screen.getByText(step.textZhTw, { exact: true })).toBeVisible()
  })

  it('英文挑戰作答前隱藏中文，作答後顯示正確英中答案', async () => {
    const step = await openFirstScenario('english-challenge')
    const correct = step.choices.find((choice) => choice.correct)!
    expect(screen.queryByText(step.textZhTw, { exact: true })).not.toBeInTheDocument()
    expect(screen.queryByText(correct.textZhTw, { exact: true })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: correct.textEn }))
    expect(screen.getByText(step.textZhTw, { exact: true })).toBeVisible()
    expect(screen.getAllByText(correct.textZhTw, { exact: true }).length).toBeGreaterThan(0)
    expect(screen.getByText(new RegExp(`正確答案：${correct.textEn}`))).toBeVisible()
  })
})
