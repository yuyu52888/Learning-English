import { useState } from 'react'
import type { VocabularyVisual } from '../types'

export function VocabularyVisual({ visual, className = 'word-visual' }: { visual: VocabularyVisual; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (visual.kind === 'svg' && visual.assetPath && !failed) {
    return <img className={className} src={`${import.meta.env.BASE_URL}${visual.assetPath}`} alt={visual.alt} data-asset-id={visual.assetId} data-visual-type={visual.visualType} onError={() => setFailed(true)}/>
  }
  return <span className={className} role="img" aria-label={failed ? `${visual.alt}（圖片無法載入，顯示替代圖示）` : visual.alt} data-asset-id={visual.assetId} data-visual-type={visual.visualType}>{failed ? visual.fallback : visual.value}</span>
}
