import { useMemo, useState } from 'react'
import type { LearningScene } from '../../types'
import { scenes } from '../../data/scenes'
import { vocabularyById } from '../../data/vocabulary'
import { selectVocabularyExample } from '../../data/vocabulary/examples'
import { WordCard } from '../../components/WordCard'
import { LessonRunner } from './LessonRunner'
import { ScenarioHub } from './ScenarioHub'
import { GameHub } from './GameHub'

type LearnView = 'explore' | 'dialogue' | 'games'

function LearnTabs({ view, setView }: { view: LearnView; setView: (view: LearnView) => void }) {
  return <nav className="learn-tabs" aria-label="學習模式">{[
    { value: 'explore' as const, label: '場景探索', icon: '🗺️' },
    { value: 'dialogue' as const, label: '情境對話', icon: '💬' },
    { value: 'games' as const, label: '小遊戲', icon: '🎮' },
  ].map((item) => <button key={item.value} type="button" className={view === item.value ? 'active' : ''} aria-current={view === item.value ? 'page' : undefined} onClick={() => setView(item.value)}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}</nav>
}

export function LearnPage() {
  const [view, setView] = useState<LearnView>('explore')
  const [scene, setScene] = useState<LearningScene>()
  const [selectedId, setSelectedId] = useState<string>()
  const [lesson, setLesson] = useState(false)
  const selected = selectedId ? vocabularyById.get(selectedId) : undefined
  const selectedExample = useMemo(() => selected ? selectVocabularyExample(selected.examples) : undefined, [selected])

  if (lesson && scene) return <LessonRunner scene={scene} onClose={() => { setLesson(false); setScene(undefined); setSelectedId(undefined) }}/>
  if (view === 'dialogue') return <div className="page"><LearnTabs view={view} setView={setView}/><ScenarioHub/></div>
  if (view === 'games') return <div className="page"><LearnTabs view={view} setView={setView}/><GameHub/></div>

  if (scene) return <div className="page scene-page"><LearnTabs view={view} setView={setView}/><div className="page-title-row"><button type="button" className="secondary-button" onClick={() => { setScene(undefined); setSelectedId(undefined) }}>← 回地圖</button><div><p className="eyebrow">{scene.titleEn}</p><h1>{scene.titleZhTW}</h1></div></div><div className="scene-layout"><section><p>{scene.description}</p><div className="scene-canvas"><img src={`${import.meta.env.BASE_URL}${scene.backgroundAsset}`} alt={`${scene.titleZhTW}生活情境插圖`}/>{scene.interactiveItems.map((hotspot) => { const word = vocabularyById.get(hotspot.vocabularyId)!; return <button key={hotspot.id} type="button" className="scene-hotspot" style={{ left: `${hotspot.xPercent}%`, top: `${hotspot.yPercent}%`, width: `${hotspot.widthPercent}%`, height: `${hotspot.heightPercent}%` }} onClick={() => setSelectedId(word.id)} aria-label={`Find ${word.word}`}><span>{word.visual.value}</span></button> })}</div></section><aside className="scene-word-panel">{selected && selectedExample ? <WordCard item={selected} example={selectedExample}/> : <div className="empty-prompt"><span aria-hidden="true">👆</span><h2>Tap an object.</h2><p>點選物品後會看到英文、繁體中文與生活例句。</p></div>}<button type="button" className="primary-button wide" onClick={() => setLesson(true)}>開始 3 分鐘課程</button></aside></div></div>

  return <div className="page"><LearnTabs view={view} setView={setView}/><header className="page-header"><p className="eyebrow">Life scene adventure</p><h1>選一個地區探索</h1><p>點進場景找物品，再完成一段短課程。</p></header><div className="region-grid">{scenes.map((item, index) => <button key={item.id} type="button" className="region-card" onClick={() => setScene(item)}><span className="region-number">{index + 1}</span><img src={`${import.meta.env.BASE_URL}${item.backgroundAsset}`} alt=""/><div><strong>{item.titleZhTW}</strong><span>{item.titleEn}</span><small>{item.description}</small></div></button>)}</div></div>
}
