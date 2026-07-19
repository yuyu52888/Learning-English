import type { Theme } from '../types'

export const themes: Theme[] = [
  { id: 'colors', titleZhTW: '顏色', titleEn: 'Colors', icon: '🎨', regionId: 'home' },
  { id: 'shapes', titleZhTW: '形狀', titleEn: 'Shapes', icon: '🔷', regionId: 'school' },
  { id: 'numbers-time', titleZhTW: '數字與時間', titleEn: 'Numbers and Time', icon: '🕒', regionId: 'city' },
  { id: 'family-people', titleZhTW: '家人與人物', titleEn: 'Family and People', icon: '👨‍👩‍👧', regionId: 'home' },
  { id: 'body', titleZhTW: '身體', titleEn: 'Body', icon: '🖐️', regionId: 'sports' },
  { id: 'feelings', titleZhTW: '感受', titleEn: 'Feelings', icon: '😊', regionId: 'home' },
  { id: 'classroom', titleZhTW: '教室', titleEn: 'Classroom', icon: '🏫', regionId: 'school' },
  { id: 'school-things', titleZhTW: '文具與學用品', titleEn: 'School Things', icon: '✏️', regionId: 'school' },
  { id: 'rooms-home', titleZhTW: '家中空間', titleEn: 'Rooms at Home', icon: '🏠', regionId: 'home' },
  { id: 'furniture-appliances', titleZhTW: '家具與家電', titleEn: 'Furniture and Appliances', icon: '🛋️', regionId: 'home' },
  { id: 'food', titleZhTW: '食物', titleEn: 'Food', icon: '🍎', regionId: 'food' },
  { id: 'drinks', titleZhTW: '飲料', titleEn: 'Drinks', icon: '🥛', regionId: 'food' },
  { id: 'clothes', titleZhTW: '衣物', titleEn: 'Clothes', icon: '👕', regionId: 'city' },
  { id: 'daily-routines', titleZhTW: '日常作息', titleEn: 'Daily Routines', icon: '🌅', regionId: 'home' },
  { id: 'animals', titleZhTW: '動物', titleEn: 'Animals', icon: '🐘', regionId: 'animal' },
  { id: 'plants-nature', titleZhTW: '植物與自然', titleEn: 'Plants and Nature', icon: '🌳', regionId: 'nature' },
  { id: 'weather-seasons', titleZhTW: '天氣與季節', titleEn: 'Weather and Seasons', icon: '🌦️', regionId: 'weather' },
  { id: 'transportation', titleZhTW: '交通工具', titleEn: 'Transportation', icon: '🚌', regionId: 'city' },
  { id: 'places-town', titleZhTW: '城市地點', titleEn: 'Places in Town', icon: '🏙️', regionId: 'city' },
  { id: 'sports-hobbies', titleZhTW: '運動與興趣', titleEn: 'Sports and Hobbies', icon: '⚽', regionId: 'sports' },
  { id: 'jobs', titleZhTW: '職業', titleEn: 'Jobs', icon: '🧑‍⚕️', regionId: 'city' },
  { id: 'common-verbs', titleZhTW: '常用動詞', titleEn: 'Common Verbs', icon: '🏃', regionId: 'sports' },
  { id: 'adjectives-opposites', titleZhTW: '形容詞與相反詞', titleEn: 'Adjectives and Opposites', icon: '↔️', regionId: 'weather' },
  { id: 'positions-phrases', titleZhTW: '方位與生活片語', titleEn: 'Position and Simple Phrases', icon: '🧭', regionId: 'nature' },
]

export const themeById = new Map(themes.map((theme) => [theme.id, theme]))
