import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QuizQuestionView } from '../../components/QuizQuestionView'
import { vocabulary } from '../../data/vocabulary'
import { createQuiz, QUIZ_TYPES } from '../../lib/quiz'

vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({ settings: { speechEnabled: true, speechLocale: 'en-US', speechRate: 0.75, learningSupportMode: 'english-first' } }),
}))

describe('QuizQuestionView 第二階段題型', () => {
  it('15 種正式題型都能渲染且保有可操作控制項', () => {
    const questions = createQuiz(vocabulary.slice(0, 80), QUIZ_TYPES.length, true, () => 0.25)
    for (const question of questions) {
      const view = render(<QuizQuestionView question={question} onAnswer={() => undefined}/>)
      expect(view.container.querySelector('.quiz-question'), question.type).toBeInTheDocument()
      expect(view.container.querySelectorAll('button').length, question.type).toBeGreaterThan(0)
      view.unmount()
    }
  })

  it('English first 預設不顯示中文，按提示後才顯示', async () => {
    const target = vocabulary[0]
    const question = createQuiz(vocabulary.slice(0, 20), 1, true, () => 0, ['image-word'])[0]
    render(<QuizQuestionView question={{ ...question, vocabularyId: target.id, optionIds: vocabulary.slice(0, 4).map((item) => item.id) }} onAnswer={vi.fn()}/>)
    expect(screen.queryByText(target.zhTW)).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '需要提示' }))
    await userEvent.click(screen.getByRole('button', { name: '需要提示' }))
    expect(screen.getByText(`中文提示：${target.zhTW}`)).toBeVisible()
  })
})
