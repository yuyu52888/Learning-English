import type { LearningScene } from '../types'

const allBands = ['A', 'B', 'C'] as const

export const scenes: LearningScene[] = [
  {
    id: 'home-room', titleZhTW: '我的家', titleEn: 'Home', description: '在溫暖的房間找一找生活用品。', regionId: 'home',
    gradeBands: [...allBands], backgroundAsset: 'scenes/home.svg',
    vocabularyIds: ['furniture-appliances-01-bed', 'furniture-appliances-05-lamp', 'furniture-appliances-06-television', 'rooms-home-01-bedroom', 'classroom-07-door'],
    interactiveItems: [
      { id: 'home-bed', vocabularyId: 'furniture-appliances-01-bed', xPercent: 18, yPercent: 57, widthPercent: 31, heightPercent: 28 },
      { id: 'home-lamp', vocabularyId: 'furniture-appliances-05-lamp', xPercent: 54, yPercent: 34, widthPercent: 13, heightPercent: 30 },
      { id: 'home-tv', vocabularyId: 'furniture-appliances-06-television', xPercent: 68, yPercent: 47, widthPercent: 20, heightPercent: 24 },
    ],
  },
  {
    id: 'school-classroom', titleZhTW: '開心校園', titleEn: 'School', description: '把文具帶進明亮的教室。', regionId: 'school',
    gradeBands: [...allBands], backgroundAsset: 'scenes/school.svg',
    vocabularyIds: ['school-things-01-book', 'school-things-03-pencil', 'school-things-06-ruler', 'classroom-04-desk', 'classroom-06-board'],
    interactiveItems: [
      { id: 'school-board', vocabularyId: 'classroom-06-board', xPercent: 24, yPercent: 20, widthPercent: 39, heightPercent: 24 },
      { id: 'school-desk', vocabularyId: 'classroom-04-desk', xPercent: 38, yPercent: 58, widthPercent: 28, heightPercent: 24 },
      { id: 'school-book', vocabularyId: 'school-things-01-book', xPercent: 45, yPercent: 52, widthPercent: 13, heightPercent: 12 },
    ],
  },
  {
    id: 'food-market', titleZhTW: '美食街', titleEn: 'Food Street', description: '在市場挑選今天想吃的食物。', regionId: 'food',
    gradeBands: [...allBands], backgroundAsset: 'scenes/food.svg',
    vocabularyIds: ['food-01-apple', 'drinks-02-milk', 'food-07-bread', 'food-20-pizza', 'food-12-egg'],
    interactiveItems: [
      { id: 'food-apple', vocabularyId: 'food-01-apple', xPercent: 22, yPercent: 48, widthPercent: 15, heightPercent: 22 },
      { id: 'food-milk', vocabularyId: 'drinks-02-milk', xPercent: 47, yPercent: 42, widthPercent: 14, heightPercent: 28 },
      { id: 'food-bread', vocabularyId: 'food-07-bread', xPercent: 68, yPercent: 49, widthPercent: 20, heightPercent: 20 },
    ],
  },
  {
    id: 'animal-island', titleZhTW: '動物島', titleEn: 'Animal Island', description: '和可愛動物打招呼。', regionId: 'animal',
    gradeBands: [...allBands], backgroundAsset: 'scenes/animal.svg',
    vocabularyIds: ['animals-01-dog', 'animals-02-cat', 'animals-03-bird', 'animals-05-rabbit', 'animals-18-elephant'],
    interactiveItems: [
      { id: 'animal-dog', vocabularyId: 'animals-01-dog', xPercent: 18, yPercent: 58, widthPercent: 18, heightPercent: 28 },
      { id: 'animal-bird', vocabularyId: 'animals-03-bird', xPercent: 47, yPercent: 27, widthPercent: 13, heightPercent: 20 },
      { id: 'animal-elephant', vocabularyId: 'animals-18-elephant', xPercent: 66, yPercent: 52, widthPercent: 25, heightPercent: 34 },
    ],
  },
  {
    id: 'nature-park', titleZhTW: '自然公園', titleEn: 'Nature Park', description: '沿著步道發現植物與山水。', regionId: 'nature',
    gradeBands: [...allBands], backgroundAsset: 'scenes/nature.svg',
    vocabularyIds: ['plants-nature-01-tree', 'plants-nature-02-flower', 'plants-nature-03-grass', 'plants-nature-08-river', 'plants-nature-10-mountain'],
    interactiveItems: [
      { id: 'nature-tree', vocabularyId: 'plants-nature-01-tree', xPercent: 15, yPercent: 30, widthPercent: 22, heightPercent: 50 },
      { id: 'nature-flower', vocabularyId: 'plants-nature-02-flower', xPercent: 44, yPercent: 60, widthPercent: 13, heightPercent: 22 },
      { id: 'nature-mountain', vocabularyId: 'plants-nature-10-mountain', xPercent: 65, yPercent: 20, widthPercent: 28, heightPercent: 40 },
    ],
  },
  {
    id: 'sports-field', titleZhTW: '活力運動場', titleEn: 'Sports Field', description: '選一項喜歡的運動動起來。', regionId: 'sports',
    gradeBands: [...allBands], backgroundAsset: 'scenes/sports.svg',
    vocabularyIds: ['sports-hobbies-01-soccer', 'sports-hobbies-02-basketball', 'sports-hobbies-07-swimming', 'sports-hobbies-08-running', 'sports-hobbies-09-cycling'],
    interactiveItems: [
      { id: 'sports-soccer', vocabularyId: 'sports-hobbies-01-soccer', xPercent: 17, yPercent: 57, widthPercent: 20, heightPercent: 28 },
      { id: 'sports-running', vocabularyId: 'sports-hobbies-08-running', xPercent: 44, yPercent: 40, widthPercent: 18, heightPercent: 42 },
      { id: 'sports-cycling', vocabularyId: 'sports-hobbies-09-cycling', xPercent: 68, yPercent: 48, widthPercent: 23, heightPercent: 35 },
    ],
  },
  {
    id: 'city-center', titleZhTW: '城市中心', titleEn: 'City Center', description: '認識街道、交通與城市地點。', regionId: 'city',
    gradeBands: [...allBands], backgroundAsset: 'scenes/city.svg',
    vocabularyIds: ['transportation-02-bus', 'transportation-03-train', 'transportation-19-traffic-light', 'places-town-02-hospital', 'places-town-05-supermarket'],
    interactiveItems: [
      { id: 'city-bus', vocabularyId: 'transportation-02-bus', xPercent: 15, yPercent: 57, widthPercent: 27, heightPercent: 25 },
      { id: 'city-light', vocabularyId: 'transportation-19-traffic-light', xPercent: 48, yPercent: 33, widthPercent: 11, heightPercent: 38 },
      { id: 'city-hospital', vocabularyId: 'places-town-02-hospital', xPercent: 65, yPercent: 22, widthPercent: 27, heightPercent: 42 },
    ],
  },
  {
    id: 'weather-mountain', titleZhTW: '天氣山', titleEn: 'Weather Mountain', description: '觀察天空，說出今天的天氣。', regionId: 'weather',
    gradeBands: [...allBands], backgroundAsset: 'scenes/weather.svg',
    vocabularyIds: ['weather-seasons-01-sunny', 'weather-seasons-02-rainy', 'weather-seasons-03-cloudy', 'weather-seasons-04-windy', 'weather-seasons-15-rainbow'],
    interactiveItems: [
      { id: 'weather-sun', vocabularyId: 'weather-seasons-01-sunny', xPercent: 15, yPercent: 13, widthPercent: 19, heightPercent: 28 },
      { id: 'weather-cloud', vocabularyId: 'weather-seasons-03-cloudy', xPercent: 44, yPercent: 20, widthPercent: 25, heightPercent: 24 },
      { id: 'weather-rainbow', vocabularyId: 'weather-seasons-15-rainbow', xPercent: 64, yPercent: 35, widthPercent: 29, heightPercent: 38 },
    ],
  },
]

export const sceneByRegion = new Map(scenes.map((scene) => [scene.regionId, scene]))
