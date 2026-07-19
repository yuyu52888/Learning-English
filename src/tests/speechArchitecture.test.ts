import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const productionFiles = [
  'src/components/SpeakButton.tsx',
  'src/components/DialoguePlaybackControls.tsx',
  'src/components/QuizQuestionView.tsx',
  'src/features/learn/ScenarioHub.tsx',
  'src/features/learn/GameHub.tsx',
  'src/features/learn/LessonRunner.tsx',
  'src/features/settings/SettingsPanel.tsx',
]

describe('共用語音架構', () => {
  it('元件不直接建立 utterance、不直接呼叫 speechSynthesis，也不把 rate 寫死為 1', () => {
    for (const relativePath of productionFiles) {
      const source = readFileSync(join(process.cwd(), relativePath), 'utf8')
      expect(source, relativePath).not.toMatch(/new\s+(?:window\.)?SpeechSynthesisUtterance/)
      expect(source, relativePath).not.toMatch(/speechSynthesis\.(?:speak|cancel|resume)/)
      expect(source, relativePath).not.toMatch(/(?:utterance\.)?rate\s*=\s*1(?:\D|$)/)
      expect(source, relativePath).not.toContain('rate={1}')
    }
  })
})
