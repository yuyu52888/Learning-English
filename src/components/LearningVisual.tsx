import type { LearningImageAsset } from '../types'

export function LearningVisual({ asset, size = 'large' }: { asset: LearningImageAsset; size?: 'small' | 'large' }) {
  return (
    <span
      className={`learning-visual learning-visual--${asset.palette} learning-visual--${size}`}
      role="img"
      aria-label={asset.alt}
      data-asset-id={asset.assetId}
      data-visual-type={asset.visualType}
    >
      <span className="learning-visual__shine" aria-hidden="true" />
      <span className="learning-visual__glyph" aria-hidden="true">{asset.glyph}</span>
    </span>
  )
}
