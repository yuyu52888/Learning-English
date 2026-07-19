import type { ExampleDifficulty, GradeBand, PartOfSpeech, VocabularyExample } from '../../types'
import { translateVocabularyExample } from './exampleTranslations'

type ExampleSource = {
  id: string
  word: string
  zhTW: string
  gradeBand: GradeBand
  themeId: string
  partOfSpeech: PartOfSpeech
}

type Template = (word: string) => string

const contexts: Record<string, string> = {
  colors: '美術課', shapes: '教室', 'numbers-time': '日常作息', 'family-people': '家庭', body: '健康', feelings: '表達感受',
  classroom: '教室', 'school-things': '學校', 'rooms-home': '家庭', 'furniture-appliances': '客廳', food: '用餐', drinks: '餐廳',
  clothes: '穿衣', 'daily-routines': '日常作息', animals: '動物園', 'plants-nature': '公園', 'weather-seasons': '天氣',
  transportation: '交通', 'places-town': '問路', 'sports-hobbies': '運動', jobs: '社區', 'common-verbs': '同學互動',
  'adjectives-opposites': '描述物品', 'positions-phrases': '問路',
}

const templates: Record<string, Template[]> = {
  colors: [
    (w) => `My pencil case is ${w}.`, (w) => `Please color the star ${w}.`, (w) => `I chose the ${w} crayon.`,
    (w) => `Can you find something ${w}?`, (w) => `The kite looks ${w} today.`, (w) => `Is your cup ${w}?`,
    (w) => `We painted one wall ${w}.`, (w) => `${title(w)} is on my color card.`,
  ],
  shapes: [
    (w) => `Draw one ${w} here.`, (w) => `I found a ${w} sign.`, (w) => `Please trace the ${w} slowly.`,
    (w) => `Can you build a ${w}?`, (w) => `The puzzle needs a ${w}.`, (w) => `Where is the ${w} block?`,
    (w) => `We made a ${w} with sticks.`, (w) => `Point to the ${w} on the page.`,
  ],
  'numbers-time': [
    (w) => `Please say ${w} with me.`, (w) => `Can you point to ${w}?`, (w) => `We use ${w} in our lesson.`,
    (w) => `I wrote ${w} on my card.`, (w) => `Do you remember ${w}?`, (w) => `Let's find ${w} on the chart.`,
    (w) => `Our class talks about ${w} today.`, (w) => `Show me where ${w} belongs.`,
  ],
  'family-people': [
    (w) => `I see ${w} in this photo.`, (w) => `${title(w)} came to our picnic.`, (w) => `We made a card for ${w}.`,
    (w) => `Can ${w} join our game?`, (w) => `I waved hello to ${w}.`, (w) => `Please save a seat for ${w}.`,
    (w) => `We talked with ${w} after dinner.`, (w) => `Who is standing beside ${w}?`,
  ],
  body: [
    (w) => `Touch your ${w} gently.`, (w) => `Please point to your ${w}.`, (w) => `My ${w} feels better now.`,
    (w) => `Wash your ${w} before dinner.`, (w) => `Can you move your ${w}?`, (w) => `The doctor checked my ${w}.`,
    (w) => `Keep your ${w} safe during sports.`, (w) => `I drew a picture of my ${w}.`,
  ],
  feelings: [
    (w) => `I feel ${w} today.`, (w) => `My friend looks ${w}.`, (w) => `Do you feel ${w} now?`,
    (w) => `I get ${w} after the game.`, (w) => `Please tell me when you feel ${w}.`, (w) => `Ben felt ${w} before his turn.`,
    (w) => `What helps you when you are ${w}?`, (w) => `It is okay to feel ${w} sometimes.`,
  ],
  classroom: [
    (w) => `I can find ${w} at school.`, (w) => `Please point to the ${w}.`, (w) => `We walked past the ${w}.`,
    (w) => `Can you see the ${w}?`, (w) => `The ${w} is ready for class.`, (w) => `Let's meet beside the ${w}.`,
    (w) => `Our teacher showed us the ${w}.`, (w) => `Please keep the ${w} neat today.`,
  ],
  'school-things': [
    (w) => `Put ${w} in your school bag.`, (w) => `May I borrow your ${w}?`, (w) => `I use ${w} in class.`,
    (w) => `Please bring ${w} to school.`, (w) => `Can you find ${w} on the desk?`, (w) => `My friend shared ${w} with me.`,
    (w) => `We need ${w} for this activity.`, (w) => `Remember to pack ${w} tonight.`,
  ],
  'rooms-home': [
    (w) => `Can you find ${w} at home?`, (w) => `We keep ${w} clean.`, (w) => `I walked through the ${w}.`,
    (w) => `Please look near the ${w}.`, (w) => `Our cat likes the ${w}.`, (w) => `Where is ${w} in this house?`,
    (w) => `My family meets by the ${w}.`, (w) => `Let's tidy ${w} before dinner.`,
  ],
  'furniture-appliances': [
    (w) => `The ${w} is in our home.`, (w) => `Please clean the ${w}.`, (w) => `Can you find the ${w}?`,
    (w) => `We use the ${w} every day.`, (w) => `Do not touch the ${w} yet.`, (w) => `Dad checked the ${w} this morning.`,
    (w) => `Please turn off the ${w} now.`, (w) => `The ${w} is beside the wall.`,
  ],
  food: [
    (w) => `We have ${w} for lunch.`, (w) => `Please put ${w} on the plate.`, (w) => `I shared ${w} with my friend.`,
    (w) => `Can I have some ${w}?`, (w) => `Mom packed ${w} for our picnic.`, (w) => `Would you like ${w} for dinner?`,
    (w) => `We bought fresh ${w} at the market.`, (w) => `Please save some ${w} for me.`,
  ],
  drinks: [
    (w) => `May I have ${w}, please?`, (w) => `Please pour some ${w}.`, (w) => `I drink ${w} with breakfast.`,
    (w) => `Can we share this ${w}?`, (w) => `Dad put ${w} in the refrigerator.`, (w) => `Would you like warm ${w}?`,
    (w) => `The shop sells cold ${w} today.`, (w) => `Please bring ${w} to the table.`,
  ],
  clothes: [
    (w) => `I chose ${w} for today.`, (w) => `Please put on your ${w}.`, (w) => `My ${w} is in the closet.`,
    (w) => `Can you fold the ${w}?`, (w) => `We packed ${w} for the trip.`, (w) => `Do you like this ${w}?`,
    (w) => `I wear ${w} when it is cold.`, (w) => `Please hang the ${w} by the door.`,
  ],
  'daily-routines': [
    (w) => `I ${w} every day.`, (w) => `Please remember to ${w}.`, (w) => `I ${w} before school.`,
    (w) => `Can you ${w} by yourself?`, (w) => `We ${w} after dinner.`, (w) => `My brother helps me ${w}.`,
    (w) => `I always ${w} before bedtime.`, (w) => `What time do you ${w}?`,
  ],
  animals: [
    (w) => `We saw ${w} at the zoo.`, (w) => `The ${w} is eating now.`, (w) => `Can you hear the ${w}?`,
    (w) => `I drew ${w} in my notebook.`, (w) => `Please find the ${w} picture.`, (w) => `What does the ${w} like to eat?`,
    (w) => `The ${w} moved behind the tree.`, (w) => `Would you like to learn about ${w}?`,
  ],
  'plants-nature': [
    (w) => `We found ${w} on our walk.`, (w) => `Please look at the ${w}.`, (w) => `I drew ${w} in my nature book.`,
    (w) => `Can you see ${w} outside?`, (w) => `We took a photo of ${w}.`, (w) => `The class learned about ${w} today.`,
    (w) => `Let's keep the ${w} clean and safe.`, (w) => `What can you find near ${w}?`,
  ],
  'weather-seasons': [
    (w) => `Today feels ${w}.`, (w) => `The weather card says ${w}.`, (w) => `Can you point to ${w}?`,
    (w) => `We talked about ${w} this morning.`, (w) => `I drew ${w} on my calendar.`, (w) => `What do you wear when it is ${w}?`,
    (w) => `Our class chart shows ${w} today.`, (w) => `Tell your family about ${w} weather.`,
  ],
  transportation: [
    (w) => `We saw ${w} near the station.`, (w) => `Please point to the ${w}.`, (w) => `I drew ${w} on the map.`,
    (w) => `Can you find ${w} in town?`, (w) => `The ${w} is easy to spot.`, (w) => `We waited safely beside the ${w}.`,
    (w) => `Our teacher explained how ${w} works.`, (w) => `Where did you see ${w} today?`,
  ],
  'places-town': [
    (w) => `We stopped at the ${w}.`, (w) => `Can you find the ${w}?`, (w) => `The ${w} is on this map.`,
    (w) => `Please show me the way to ${w}.`, (w) => `My family visited the ${w}.`, (w) => `Is the ${w} near here?`,
    (w) => `Turn left after the ${w}.`, (w) => `How can we get to the ${w}?`,
  ],
  'sports-hobbies': [
    (w) => `I enjoy ${w} after school.`, (w) => `We practice ${w} together.`, (w) => `My friend likes ${w}.`,
    (w) => `Can I try ${w} today?`, (w) => `Our class learned about ${w}.`, (w) => `What do you need for ${w}?`,
    (w) => `I want to get better at ${w}.`, (w) => `Would you like to do ${w} with me?`,
  ],
  jobs: [
    (w) => `I talked with the ${w}.`, (w) => `The ${w} helps our town.`, (w) => `We learned about the ${w}.`,
    (w) => `Can you find the ${w} picture?`, (w) => `The ${w} came to our school.`, (w) => `What tools does the ${w} use?`,
    (w) => `Our class asked the ${w} a question.`, (w) => `Would you like to be a ${w}?`,
  ],
  'common-verbs': [
    (w) => `I can ${w} now.`, (w) => `Please ${w} with me.`, (w) => `We ${w} during class.`,
    (w) => `Can you ${w} carefully?`, (w) => `My friend helps me ${w}.`, (w) => `It is your turn to ${w}.`,
    (w) => `Our teacher asked us to ${w}.`, (w) => `When do you like to ${w}?`,
  ],
  'adjectives-opposites': [
    (w) => `Can you find something ${w}?`, (w) => `This picture looks ${w}.`, (w) => `The word ${w} fits here.`,
    (w) => `I drew one thing that is ${w}.`, (w) => `Please point to the ${w} object.`, (w) => `Which toy seems ${w} to you?`,
    (w) => `We compared a ${w} box and another box.`, (w) => `Tell me why this item feels ${w}.`,
  ],
  'positions-phrases': [
    (w) => `The word ${w} shows a place.`, (w) => `Please say ${w} with me.`, (w) => `I heard ${w} in the directions.`,
    (w) => `Can you use ${w} in a sentence?`, (w) => `We practice ${w} with a toy.`, (w) => `Circle ${w} on your word card.`,
    (w) => `The teacher used ${w} in the clue.`, (w) => `Show me what ${w} means here.`,
  ],
}

function title(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function wordCount(text: string): number {
  return text.replace(/[?.!,“”"]/g, '').trim().split(/\s+/).length
}

function difficultyFor(text: string): ExampleDifficulty {
  const count = wordCount(text)
  if (count <= 6) return 1
  if (count <= 9) return 2
  return 3
}

export function buildVocabularyExamples(source: ExampleSource): VocabularyExample[] {
  const sourceTemplates = templates[source.themeId]
  if (!sourceTemplates) throw new Error(`缺少 ${source.themeId} 的例句模板`)
  const count = source.gradeBand === 'A' ? 8 : 5
  return sourceTemplates.slice(0, count).map((template, index) => {
    const text = template(source.word)
    return {
      id: `${source.id}-example-${index + 1}`,
      text,
      vocabularyId: source.id,
      context: contexts[source.themeId] ?? '日常生活',
      difficulty: difficultyFor(text),
      zhTW: translateVocabularyExample(source.themeId, index, source.zhTW),
      audioText: text,
    }
  })
}

const recentIds = new Map<string, string[]>()

export function selectVocabularyExample(examples: VocabularyExample[], random: () => number = Math.random): VocabularyExample {
  if (!examples.length) throw new Error('單字沒有可用例句')
  const key = examples[0].vocabularyId
  const recent = recentIds.get(key) ?? []
  const available = examples.filter((example) => !recent.includes(example.id))
  const pool = available.length ? available : examples
  const selected = pool[Math.floor(random() * pool.length)] ?? pool[0]
  recentIds.set(key, [selected.id, ...recent.filter((id) => id !== selected.id)].slice(0, Math.min(3, examples.length - 1)))
  return selected
}

export function resetExampleHistoryForTests(): void {
  recentIds.clear()
}
