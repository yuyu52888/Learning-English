import type { CharacterId, CharacterMood } from '../types'

const characters: Record<CharacterId, { name: string; color: string; hair: string; accessory: string }> = {
  mia: { name: 'Mia', color: '#ffd5df', hair: '#6b4234', accessory: '★' },
  leo: { name: 'Leo', color: '#cbe7ff', hair: '#503a2f', accessory: '●' },
  amy: { name: 'Amy', color: '#e6d7ff', hair: '#3f302b', accessory: '♥' },
  ben: { name: 'Ben', color: '#d8efc8', hair: '#6a4a2f', accessory: '▲' },
  parent: { name: '家長', color: '#ffe2bb', hair: '#65483b', accessory: '⌂' },
  teacher: { name: '老師', color: '#cdebdc', hair: '#4d3a34', accessory: '✎' },
  classmate: { name: '同學', color: '#ffe6a8', hair: '#5c4031', accessory: '◆' },
  shopkeeper: { name: '店員', color: '#ffd0be', hair: '#48372f', accessory: '▣' },
  doctor: { name: '醫生', color: '#d8edf5', hair: '#4b403c', accessory: '+' },
}

const faces: Record<CharacterMood, string> = {
  happy: '◕‿◕', thinking: '◕﹏◕', surprised: '⊙o⊙', encouraging: '◕ᴗ◕', speaking: '◕o◕', waiting: '◕‿◕', correct: '★‿★', retry: '◕⌣◕',
}

export function QCharacter({ id, mood = 'happy', size = 'medium' }: { id: CharacterId; mood?: CharacterMood; size?: 'small' | 'medium' }) {
  const character = characters[id]
  return <figure className={`q-character ${size}`} role="img" aria-label={`${character.name}，${mood}`} style={{ '--character-color': character.color, '--hair-color': character.hair } as React.CSSProperties}>
    <div className="q-head"><span className="q-hair"/><span className="q-face">{faces[mood]}</span><span className="q-accessory">{character.accessory}</span></div>
    <div className="q-body"><span className="q-arm left"/><span className="q-arm right"/></div>
    <figcaption>{character.name}</figcaption>
  </figure>
}
