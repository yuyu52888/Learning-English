import { buildScenario } from './buildScenario'

export const townScenarios = [
  buildScenario({
    scenarioId: 'restaurant-order', title: '在餐廳點餐', location: 'Restaurant', difficulty: 2,
    characters: ['mia', 'shopkeeper'], backgroundAsset: 'scenes/food.svg', learningGoals: ['Order food', 'Choose a drink', 'Ask for the bill'],
    vocabularyIds: ['places-town-06-restaurant', 'food-11-sandwich', 'drinks-01-water'], usefulPatterns: ['I would like ...', 'May I have ...?'],
    steps: [
      { speakerId: 'shopkeeper', text: 'Hello! What would you like to eat?', correctReply: 'I would like a sandwich, please.', distractors: ['The sandwich is on this page.', 'I ate lunch at school.'], hint: 'Order one food politely.' },
      { speakerId: 'shopkeeper', text: 'What would you like to drink?', correctReply: 'May I have some water?', distractors: ['Water is good after sports.', 'My cup is on the right.'], hint: 'Ask for a drink.' },
      { speakerId: 'mia', text: 'The food was delicious.', correctReply: 'May we have the bill, please?', distractors: ['I can cook at home.', 'The restaurant has many tables.'], hint: 'Ask what you need before leaving.' },
    ],
  }),
  buildScenario({
    scenarioId: 'play-in-park', title: '在公園玩耍', location: 'Park', difficulty: 1,
    characters: ['leo', 'amy'], backgroundAsset: 'scenes/nature.svg', learningGoals: ['Invite a friend', 'Choose an activity', 'Use safe instructions'],
    vocabularyIds: ['places-town-09-park', 'sports-hobbies-08-running', 'plants-nature-01-tree'], usefulPatterns: ['Do you want to ...?', 'Let us ...'],
    steps: [
      { speakerId: 'leo', text: 'Do you want to play in the park?', correctReply: 'Yes! Let us play together.', distractors: ['The park has many trees.', 'I went to the park yesterday.'], hint: 'Accept the invitation.' },
      { speakerId: 'amy', text: 'Should we run or play ball?', correctReply: 'Let us play ball first.', distractors: ['The ball is under the bench.', 'I can run very fast.'], hint: 'Choose one activity.' },
      { speakerId: 'leo', text: 'Please wait for me by the tree.', correctReply: 'Okay. I will wait here.', distractors: ['The tree has green leaves.', 'I need some water now.'], hint: 'Show that you understand the place.' },
    ],
  }),
  buildScenario({
    scenarioId: 'ask-weather', title: '詢問天氣', location: 'Weather Mountain', difficulty: 2,
    characters: ['amy', 'leo'], backgroundAsset: 'scenes/weather.svg', learningGoals: ['Ask about weather', 'Choose clothes', 'Plan an activity'],
    vocabularyIds: ['weather-seasons-01-sunny', 'weather-seasons-02-rainy', 'clothes-18-raincoat'], usefulPatterns: ['What is the weather like?', 'You need ...'],
    steps: [
      { speakerId: 'amy', text: 'What is the weather like today?', correctReply: 'It is rainy and cool.', distractors: ['The rain is on the window.', 'I like summer vacation.'], hint: 'Describe today’s weather.' },
      { speakerId: 'leo', text: 'What should I wear outside?', correctReply: 'You need a raincoat.', distractors: ['Your coat is in the closet.', 'I wear blue shoes.'], hint: 'Choose clothes for rain.' },
      { speakerId: 'amy', text: 'Can we play outside later?', correctReply: 'Yes, when the rain stops.', distractors: ['We played soccer yesterday.', 'The park is near my home.'], hint: 'Make a plan that fits the weather.' },
    ],
  }),
  buildScenario({
    scenarioId: 'doctor-visit', title: '看醫生表達感受', location: 'Clinic', difficulty: 3,
    characters: ['ben', 'doctor'], backgroundAsset: 'scenes/city.svg', learningGoals: ['Say how you feel', 'Name a body part', 'Follow simple advice'],
    vocabularyIds: ['feelings-15-sick', 'body-19-stomach', 'jobs-02-doctor'], usefulPatterns: ['My ... hurts.', 'I feel ...'],
    steps: [
      { speakerId: 'doctor', text: 'Hello, Ben. How do you feel?', correctReply: 'I feel sick today.', distractors: ['I am nine years old.', 'I came here by car.'], hint: 'Choose a feeling.' },
      { speakerId: 'doctor', text: 'Where does it hurt?', correctReply: 'My stomach hurts.', distractors: ['My stomach is under my chest.', 'I ate breakfast at seven.'], hint: 'Name the body part that hurts.' },
      { speakerId: 'doctor', text: 'Please rest and drink some water.', correctReply: 'Okay, doctor. Thank you.', distractors: ['Water is in my backpack.', 'I can run after school.'], hint: 'Agree to follow the advice.' },
    ],
  }),
  buildScenario({
    scenarioId: 'ask-directions', title: '問路與尋找地點', location: 'City Center', difficulty: 3,
    characters: ['leo', 'shopkeeper'], backgroundAsset: 'scenes/city.svg', learningGoals: ['Ask for directions', 'Follow left and right', 'Confirm a destination'],
    vocabularyIds: ['places-town-08-library', 'positions-phrases-11-left', 'positions-phrases-12-right'], usefulPatterns: ['How can I get to ...?', 'Turn left at ...'],
    steps: [
      { speakerId: 'leo', text: 'Excuse me. How can I get to the library?', correctReply: 'Go straight and turn left at the bank.', distractors: ['The library has many books.', 'I visited the bank with Dad.'], hint: 'Choose directions, not a description.' },
      { speakerId: 'shopkeeper', text: 'Do you see the supermarket on your right?', correctReply: 'Yes, I see it on my right.', distractors: ['Yes, I need to buy some milk.', 'The supermarket is very big.'], hint: 'Confirm the direction.' },
      { speakerId: 'leo', text: 'Is the library next to the park?', correctReply: 'Yes, it is beside the park.', distractors: ['The park has a playground.', 'I like reading in the library.'], hint: 'Answer the location question.' },
    ],
  }),
]
