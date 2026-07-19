import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsPanel } from '../../features/settings/SettingsPanel'

const resetActiveProgress = vi.fn(() => Promise.resolve())
vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({
    activeProfile: { id: 'p1', nickname: '小星', avatar: 'fox', grade: 3, translationDisplayMode: 'english-then-chinese', createdAt: '', stars: 0, coins: 0, petExperience: 0 },
    profiles: [], sessions: [],
    settings: { id: 'global', schemaVersion: 3, speechLocale: 'en-US', speechRate: 0.75, speechEnabled: true, learningSupportMode: 'english-first', largerText: false, reducedMotion: false, restReminder: true, challengeTimer: false, onboardingComplete: true },
    updateActiveProfile: vi.fn(), updateSettings: vi.fn(), resetActiveProgress,
    makeBackup: vi.fn(), restoreBackup: vi.fn(),
  }),
}))

describe('SettingsPanel', () => {
  it('無英文 voice 時顯示提示，且測試語音按鈕保持可操作', () => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: undefined })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined })
    render(<SettingsPanel onClose={() => undefined}/>)
    expect(screen.getByRole('heading', { name: '語音診斷' })).toBeVisible()
    expect(screen.getByText('支援 speechSynthesis').nextElementSibling).toHaveTextContent('否')
    expect(screen.getByText('英文 voice').nextElementSibling).toHaveTextContent('0')
    expect(screen.getByText('此裝置目前沒有偵測到英文語音，請檢查系統文字轉語音設定。')).toBeVisible()
    expect(screen.getByRole('button', { name: /測試英文語音：Hello! Welcome to English Quest./ })).toBeEnabled()
  })

  it('重設進度前顯示二次確認', async () => {
    render(<SettingsPanel onClose={() => undefined}/>)
    await userEvent.click(screen.getByRole('button', { name: '進入管理模式' }))
    await userEvent.click(screen.getByRole('button', { name: /重設目前進度/ }))
    expect(screen.getByRole('alertdialog')).toHaveTextContent('重設目前學生進度')
    expect(resetActiveProgress).not.toHaveBeenCalled()
  })
})
