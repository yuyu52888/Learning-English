import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VocabularyVisual } from '../../components/VocabularyVisual'

describe('VocabularyVisual', () => {
  it('本機圖片不存在時顯示可理解的 fallback 與 alt', () => {
    render(<VocabularyVisual visual={{
      kind: 'svg', value: 'unused', alt: 'apple（蘋果）的單一物件圖', assetId: 'missing-apple',
      assetPath: 'missing/apple.svg', visualType: 'object', composition: '單一蘋果置中', fallback: '🍎',
    }}/>)
    fireEvent.error(screen.getByRole('img'))
    expect(screen.getByRole('img', { name: /圖片無法載入，顯示替代圖示/ })).toHaveTextContent('🍎')
    expect(screen.getByRole('img')).toHaveAttribute('data-asset-id', 'missing-apple')
  })
})
