import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsPanel } from '../../features/settings/SettingsPanel'
import { createVoiceKey, resetSpeechServiceForTests } from '../../lib/speech'

const resetActiveProgress = vi.fn(() => Promise.resolve())
const updateSettings = vi.fn(() => Promise.resolve())
vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({
    activeProfile: { id: 'p1', nickname: '小星', avatar: 'fox', grade: 3, translationDisplayMode: 'english-then-chinese', createdAt: '', stars: 0, coins: 0, petExperience: 0 },
    profiles: [], sessions: [],
    settings: { id: 'global', schemaVersion: 4, speechLocale: 'en-US', speechRate: 0.75, speechVolume: 1, voiceSelectionMode: 'auto', speechEnabled: true, kkDisplayEnabled: true, learningSupportMode: 'english-first', largerText: false, reducedMotion: false, restReminder: true, challengeTimer: false, onboardingComplete: true },
    updateActiveProfile: vi.fn(), updateSettings, resetActiveProgress,
    makeBackup: vi.fn(), restoreBackup: vi.fn(),
  }),
}))

describe('SettingsPanel', () => {
  afterEach(() => {
    resetSpeechServiceForTests()
    updateSettings.mockClear()
  })

  it('無英文 voice 時顯示提示，且測試語音按鈕保持可操作', () => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: undefined })
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined })
    render(<SettingsPanel onClose={() => undefined}/>)
    expect(screen.getByRole('heading', { name: '語音診斷' })).toBeVisible()
    expect(screen.getByText('支援 speechSynthesis').nextElementSibling).toHaveTextContent('否')
    expect(screen.getByText('英文 voice').nextElementSibling).toHaveTextContent('0')
    expect(screen.getByText('此裝置目前沒有偵測到英文語音，請檢查系統文字轉語音設定。')).toBeVisible()
    expect(screen.getByRole('button', { name: /試聽英文語音：Hello! Welcome to English Quest. Let’s learn English together./ })).toBeEnabled()
  })

  it('可選擇英文 voice 並以穩定識別值保存', async () => {
    const naturalVoice = {
      name: 'Microsoft Ava Natural',
      lang: 'en-US',
      default: false,
      localService: true,
      voiceURI: 'ava-natural',
    } as SpeechSynthesisVoice
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class MockUtterance {
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        paused: false,
        pending: false,
        speaking: false,
        getVoices: () => [
          { name: '中文', lang: 'zh-TW', default: true, localService: true, voiceURI: 'zh' },
          naturalVoice,
        ],
        speak: vi.fn(),
        cancel: vi.fn(),
        resume: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
    })

    render(<SettingsPanel onClose={() => undefined}/>)
    await userEvent.selectOptions(screen.getByLabelText('選擇英文語音'), createVoiceKey(naturalVoice))

    expect(updateSettings).toHaveBeenCalledWith(expect.objectContaining({
      voiceSelectionMode: 'manual',
      selectedEnglishVoiceName: 'Microsoft Ava Natural',
      selectedEnglishVoiceLang: 'en-US',
      selectedEnglishVoiceId: createVoiceKey(naturalVoice),
    }))
  })

  it('重設進度前顯示二次確認', async () => {
    render(<SettingsPanel onClose={() => undefined}/>)
    await userEvent.click(screen.getByRole('button', { name: '進入管理模式' }))
    await userEvent.click(screen.getByRole('button', { name: /重設目前進度/ }))
    expect(screen.getByRole('alertdialog')).toHaveTextContent('重設目前學生進度')
    expect(resetActiveProgress).not.toHaveBeenCalled()
  })
  it('會保存 KK 音標開關', async () => {
    render(<SettingsPanel onClose={() => undefined}/> )
    await userEvent.click(screen.getByLabelText('顯示 KK 音標'))
    expect(updateSettings).toHaveBeenCalledWith(expect.objectContaining({ kkDisplayEnabled: false }))
  })
})
