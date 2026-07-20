import { useMemo, useRef, useState } from 'react'
import { LearningVisual } from '../../components/LearningVisual'
import { SpeakButton } from '../../components/SpeakButton'
import { cvcWords, getPhonicsWord, phonicsSounds, shortVowelSounds } from '../../data/phonics'
import type { ModulePracticeInput } from '../../lib/db'
import type { PhonicsActivityType } from '../../types'

const games: { id: PhonicsActivityType; title: string; description: string; icon: string }[] = [
  { id: 'sound-picture', title: '聽聲音選圖片', description: '聽範例單字，再找出正確圖片', icon: '🎧' },
  { id: 'same-initial', title: '找相同開頭音', description: '找出和提示單字相同開頭的字', icon: '🔎' },
  { id: 'short-vowel-sort', title: '短母音分類', description: '把單字放進正確的短母音家族', icon: '🧺' },
  { id: 'cvc-spell', title: 'CVC 拼字', description: '依序點字母拼出三字母單字', icon: '🧱' },
  { id: 'picture-spelling', title: '圖片選拼字', description: '看圖片找出正確英文拼字', icon: '🖼️' },
  { id: 'listen-word', title: '聽音找單字', description: '不先看中文，只靠英文聲音選字', icon: '🔊' },
  { id: 'q-mission', title: 'Q 版角色拼讀任務', description: '幫星星夥伴完成聲音任務', icon: '⭐' },
]

function distractors(target: string, all: string[]): string[] {
  const others = all.filter((item) => item !== target)
  return [target, others[(target.length + 2) % others.length], others[(target.charCodeAt(0) + 5) % others.length]].sort()
}

function CvcSpell({ onFinish, onBack }: { onFinish: (input: ModulePracticeInput) => Promise<void>; onBack: () => void }) {
  const target = cvcWords[0]
  const [answer, setAnswer] = useState<string[]>([])
  const [message, setMessage] = useState<string>()
  const startedAt = useRef(Date.now())
  const bank = useMemo(() => [...target.letters].reverse(), [target])
  const check = async () => {
    if (answer.join('') !== target.word) { setMessage('順序還可以再調整，按清除後慢慢拼。'); return }
    await onFinish({ module: 'phonics', activityType: 'cvc-spell', itemIds: [target.id], correctCount: 1, questionCount: 1, durationSeconds: (Date.now() - startedAt.current) / 1000 })
    setMessage('拼對了！c、a、t 合起來就是 cat。')
  }
  return <section className="practice-card"><button type="button" className="secondary-button" onClick={onBack}>← 遊戲選單</button><LearningVisual asset={target.imageAsset}/><h2>把字母依序拼成「{target.meaningZhTw}」</h2><div className="spelling-answer" aria-label="目前拼字">{answer.join(' ') || '＿ ＿ ＿'}</div><div className="letter-bank">{bank.map((letter, index) => <button key={letter + index} type="button" disabled={answer.length >= 3} onClick={() => setAnswer((value) => [...value, letter])}>{letter}</button>)}</div><div className="module-actions"><button type="button" className="secondary-button" onClick={() => { setAnswer([]); setMessage(undefined) }}>清除</button><button type="button" className="primary-button" onClick={() => void check()}>檢查拼字</button></div>{message ? <p className={message.startsWith('拼對') ? 'success-message' : 'gentle-feedback'} role="status">{message}</p> : null}</section>
}

export function PhonicsGames({ onFinish, onBack }: { onFinish: (input: ModulePracticeInput) => Promise<void>; onBack: () => void }) {
  const [game, setGame] = useState<PhonicsActivityType>()
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [message, setMessage] = useState<string>()
  const [done, setDone] = useState(false)
  const startedAt = useRef(Date.now())

  if (!game) return <section className="module-section"><div className="module-title-row"><button type="button" className="secondary-button" onClick={onBack}>← Phonics 路線</button><div><h2>自然發音互動遊戲</h2><p>每次只做一個短任務，錯了可以再試。</p></div></div><div className="activity-grid">{games.map((item) => <button key={item.id} type="button" onClick={() => { startedAt.current = Date.now(); setGame(item.id) }}><span aria-hidden="true">{item.icon}</span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div></section>
  if (game === 'cvc-spell') return <CvcSpell onBack={() => setGame(undefined)} onFinish={onFinish}/>

  const vowel = shortVowelSounds[index % shortVowelSounds.length]
  const targetWordText = game === 'same-initial' ? ['ball', 'cat', 'sun'][index] :
    game === 'picture-spelling' ? ['cat', 'dog', 'cup'][index] :
    game === 'q-mission' ? ['bat', 'map', 'cat'][index] :
    vowel.exampleWordIds[index % vowel.exampleWordIds.length]
  const targetWord = getPhonicsWord(targetWordText)
  const cvcTexts = cvcWords.map((item) => item.word)
  const choiceWords = game === 'same-initial'
    ? (index === 0 ? ['bat', 'cat', 'sun'] : index === 1 ? ['cup', 'dog', 'map'] : ['sit', 'pig', 'dog'])
    : game === 'short-vowel-sort'
      ? shortVowelSounds.map((sound) => sound.id)
      : distractors(targetWord.word, cvcTexts.includes(targetWord.word) ? cvcTexts : ['apple', 'egg', 'igloo', 'octopus', 'umbrella', targetWord.word])
  const correctAnswer = game === 'short-vowel-sort' ? vowel.id : game === 'same-initial' ? choiceWords[0] : targetWord.word
  const questionTitle = game === 'same-initial' ? 'Which word starts like “' + targetWord.word + '”?' :
    game === 'short-vowel-sort' ? '「' + targetWord.word + '」屬於哪一個短母音家族？' :
    game === 'q-mission' ? '幫星星夥伴找出 short a 單字' :
    game === 'picture-spelling' ? '看圖片，選出正確拼字' :
    game === 'listen-word' ? '先聽英文，再選出單字' : '先聽英文，再選出正確圖片'

  const choose = async (value: string) => {
    if (value !== correctAnswer) { setMessage('再聽一次或再看一次，你可以慢慢找。'); return }
    const nextCorrect = correct + 1
    setCorrect(nextCorrect)
    setMessage('答對了！你聽出了重要的聲音。')
    if (index === 2) {
      await onFinish({ module: 'phonics', activityType: game, itemIds: [game === 'short-vowel-sort' ? vowel.id : targetWord.word], correctCount: nextCorrect, questionCount: 3, durationSeconds: (Date.now() - startedAt.current) / 1000 })
      setDone(true)
      return
    }
    setTimeout(() => { setIndex((value) => value + 1); setMessage(undefined) }, 450)
  }

  if (done) return <section className="result-summary practice-card"><span className="result-medal" aria-hidden="true">🌟</span><h2>任務完成！</h2><p className="result-score">{correct}/3</p><p>表現已記錄，下一次會看見自己的進步。</p><button type="button" className="primary-button" onClick={onBack}>回到 Phonics</button></section>

  return <section className="practice-card"><button type="button" className="secondary-button" onClick={() => setGame(undefined)}>← 遊戲選單</button><p className="eyebrow">{games.find((item) => item.id === game)?.title} · {index + 1}/3</p><h2>{questionTitle}</h2>
    {game === 'picture-spelling' || game === 'q-mission' ? <LearningVisual asset={targetWord.imageAsset}/> : null}
    {game !== 'short-vowel-sort' && game !== 'picture-spelling' && game !== 'q-mission' ? <SpeakButton text={targetWord.audioText} label="播放聽力題英文" buttonText="播放／重播英文" sourceType="listeningQuestion"/> : null}
    <div className="module-choice-grid">{choiceWords.map((choice) => {
      const word = game === 'short-vowel-sort' ? undefined : getPhonicsWord(choice)
      const label = game === 'short-vowel-sort' ? phonicsSounds.find((sound) => sound.id === choice)?.titleEn : choice
      return <button key={choice} type="button" onClick={() => void choose(choice)}>{game === 'sound-picture' && word ? <LearningVisual asset={word.imageAsset} size="small"/> : null}<strong>{label}</strong></button>
    })}</div>{message ? <p className={message.startsWith('答對') ? 'success-message' : 'gentle-feedback'} role="status">{message}</p> : null}
  </section>
}
