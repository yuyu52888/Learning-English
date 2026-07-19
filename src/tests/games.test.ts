import { describe, expect, it } from 'vitest'
import { games } from '../features/learn/GameHub'

describe('互動小遊戲目錄', () => {
  it('提供十個可執行且有明確學習目標的遊戲', () => {
    expect(games).toHaveLength(10)
    expect(new Set(games.map((game) => game.id)).size).toBe(10)
    for (const game of games) {
      expect(game.title.length).toBeGreaterThan(2)
      expect(game.instruction.length).toBeGreaterThan(8)
      expect(game.goal.length).toBeGreaterThan(5)
      expect(game.type).toBeTruthy()
    }
  })
})
