import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProfileSwitcher } from '../../components/ProfileSwitcher'

const switchProfile = vi.fn()
vi.mock('../../app/QuestContext', () => ({
  useQuest: () => ({
    profiles: [
      { id: 'p1', nickname: '小星', avatar: 'fox' },
      { id: 'p2', nickname: '小月', avatar: 'owl' },
    ],
    activeProfile: { id: 'p1', nickname: '小星', avatar: 'fox' },
    switchProfile,
  }),
}))

describe('ProfileSwitcher', () => {
  it('切換學生時使用選定的 profile id', async () => {
    render(<ProfileSwitcher onAdd={() => undefined}/>)
    await userEvent.selectOptions(screen.getByLabelText('切換學生'), 'p2')
    expect(switchProfile).toHaveBeenCalledWith('p2')
  })
})
