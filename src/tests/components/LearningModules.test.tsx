import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HomePage } from '../../features/home/HomePage'
import { AlphabetPage } from '../../features/alphabet/AlphabetPage'
import { PhonicsPage } from '../../features/phonics/PhonicsPage'
import { PhonicsGames } from '../../features/phonics/PhonicsGames'
import { emptyModuleProgress } from '../../lib/moduleProgress'

const questValue = {
  activeProfile: { id: 'p1', nickname: '小星', avatar: 'fox' as const, grade: 2, createdAt: '2026-01-01', stars: 0, coins: 0, petExperience: 0, translationDisplayMode: 'bilingual' as const },
  progress: [],
  sessions: [],
  moduleProgress: emptyModuleProgress('p1'),
  settings: { id: 'global' as const, schemaVersion: 4, speechLocale: 'en-US' as const, speechRate: 0.75 as const, speechEnabled: true, learningSupportMode: 'english-first' as const, largerText: false, reducedMotion: false, restReminder: true, challengeTimer: false, onboardingComplete: true },
  updateSettings: vi.fn(),
  completeAlphabetLetter: vi.fn(),
  completePhonicsLesson: vi.fn(),
  recordModulePractice: vi.fn(),
}

vi.mock('../../app/QuestContext', () => ({ useQuest: () => questValue }))

describe('Alphabet 與 Phonics 頁面流程', () => {
  beforeEach(() => {
    questValue.completeAlphabetLetter.mockReset()
    questValue.completePhonicsLesson.mockReset()
    questValue.recordModulePractice.mockReset()
    questValue.moduleProgress = emptyModuleProgress('p1')
  })

  it('首頁兩張新卡片進入正確 route', async () => {
    const navigate = vi.fn()
    render(<HomePage navigate={navigate}/>)
    await userEvent.click(screen.getByRole('button', { name: /ABC 英文字母/ }))
    await userEvent.click(screen.getByRole('button', { name: /自然發音 Phonics/ }))
    expect(navigate).toHaveBeenNthCalledWith(1, 'alphabet')
    expect(navigate).toHaveBeenNthCalledWith(2, 'phonics')
  })

  it('字母列表顯示 26 個字母，詳情可前後切換並完成', async () => {
    render(<AlphabetPage navigate={vi.fn()}/>)
    expect(screen.getAllByRole('button', { name: /^學習 [A-Z] [a-z]$/ })).toHaveLength(26)
    await userEvent.click(screen.getByRole('button', { name: '學習 A a' }))
    expect(screen.getByRole('heading', { name: 'A' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '下一個字母 →' }))
    expect(screen.getByRole('heading', { name: 'B' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '完成本字母' }))
    expect(questValue.completeAlphabetLetter).toHaveBeenCalledWith('b')
  })

  it('Phonics 課程可開始並完成 short vowels', async () => {
    render(<PhonicsPage navigate={vi.fn()}/>)
    await userEvent.click(screen.getByRole('button', { name: /五個短母音/ }))
    expect(screen.getByRole('heading', { name: '五個短母音' })).toBeInTheDocument()
    expect(screen.getByText('短母音 a')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '完成本課' }))
    expect(questValue.completePhonicsLesson).toHaveBeenCalledWith('short-vowels', ['short-a', 'short-e', 'short-i', 'short-o', 'short-u'])
  })

  it('CVC 排列依 c、a、t 判斷並保存', async () => {
    const onFinish = vi.fn().mockResolvedValue(undefined)
    render(<PhonicsGames onFinish={onFinish} onBack={vi.fn()}/>)
    await userEvent.click(screen.getByRole('button', { name: /CVC 拼字/ }))
    await userEvent.click(screen.getByRole('button', { name: 'c' }))
    await userEvent.click(screen.getByRole('button', { name: 'a' }))
    await userEvent.click(screen.getByRole('button', { name: 't' }))
    await userEvent.click(screen.getByRole('button', { name: '檢查拼字' }))
    expect(screen.getByText(/拼對了/)).toBeInTheDocument()
    expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ activityType: 'cvc-spell', itemIds: ['cvc-cat'] }))
  })
})
