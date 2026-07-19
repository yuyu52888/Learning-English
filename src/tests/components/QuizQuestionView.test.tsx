import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QuizQuestionView } from '../../components/QuizQuestionView'
import { vocabulary } from '../../data/vocabulary'

vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({ settings: { speechEnabled: true, speechLocale: 'en-US', speechRate: 0.75, learningSupportMode: 'english-first' } }),
}))

describe('QuizQuestionView', () => {
  it('選擇正確選項回報答對與首次作答 metadata', async () => {
    const onAnswer = vi.fn()
    const target = vocabulary[0]
    render(<QuizQuestionView question={{ id: 'q1', type: 'matching', vocabularyId: target.id, prompt: 'Match the picture.', optionIds: vocabulary.slice(0, 4).map((item) => item.id) }} onAnswer={onAnswer}/>)
    await userEvent.click(screen.getByRole('button', { name: target.word }))
    expect(onAnswer).toHaveBeenCalledWith(true, expect.objectContaining({ firstTry: true, hintsUsed: 0, questionType: 'matching' }))
  })

  it('拖放題提供可點擊的觸控與鍵盤替代操作', async () => {
    const onAnswer = vi.fn()
    const target = vocabulary[0]
    render(<QuizQuestionView question={{ id: 'q2', type: 'drag-scene', vocabularyId: target.id, prompt: 'Put it in the bag.', optionIds: vocabulary.slice(0, 4).map((item) => item.id) }} onAnswer={onAnswer}/>)
    expect(screen.getByLabelText('冒險背包放置區')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: target.word }))
    expect(onAnswer).toHaveBeenCalledWith(true, expect.objectContaining({ firstTry: true, questionType: 'drag-scene' }))
  })
})
