import { buildScenario } from './buildScenario'

export const homeScenarios = [
  buildScenario({
    scenarioId: 'family-breakfast', title: '在家吃早餐', location: 'Kitchen', difficulty: 1,
    characters: ['ben', 'parent'], backgroundAsset: 'scenes/food.svg', learningGoals: ['Ask for food', 'Choose a drink', 'Use please'],
    vocabularyIds: ['food-07-bread', 'food-12-egg', 'drinks-02-milk'], usefulPatterns: ['May I have ...?', 'Yes, please.'],
    steps: [
      { speakerId: 'parent', text: 'Good morning! Would you like an egg?', correctReply: 'Yes, please. I would like an egg.', distractors: ['The egg is a circle.', 'I went to bed early.'], hint: 'Accept the breakfast food politely.' },
      { speakerId: 'parent', text: 'What would you like to drink?', correctReply: 'May I have some milk?', distractors: ['I drink after school.', 'The cup is on the table.'], hint: 'Ask for a drink.' },
      { speakerId: 'ben', text: 'Breakfast is ready. Let us eat!', correctReply: 'Thank you for breakfast!', distractors: ['Please close the bedroom.', 'My lunch box is blue.'], hint: 'Thank the person who made breakfast.' },
    ],
  }),
  buildScenario({
    scenarioId: 'clean-bedroom', title: '幫忙整理房間', location: 'Bedroom', difficulty: 2,
    characters: ['amy', 'parent'], backgroundAsset: 'scenes/home.svg', learningGoals: ['Follow room instructions', 'Describe locations', 'Offer help'],
    vocabularyIds: ['furniture-appliances-01-bed', 'furniture-appliances-05-lamp', 'daily-routines-16-clean-my-room'], usefulPatterns: ['Put ... on ...', 'I can help.'],
    steps: [
      { speakerId: 'parent', text: 'Please put the books on the shelf.', correctReply: 'Okay. I will put them on the shelf.', distractors: ['The books are very interesting.', 'I need a book for school.'], hint: 'Repeat the action you will do.' },
      { speakerId: 'amy', text: 'Where should I put this pillow?', correctReply: 'Put the pillow on the bed.', distractors: ['The pillow feels very soft.', 'Please open the front door.'], hint: 'Choose the correct place for a pillow.' },
      { speakerId: 'parent', text: 'The room looks clean now.', correctReply: 'We did it together!', distractors: ['The lamp is next to the bed.', 'I clean my shoes on Friday.'], hint: 'Celebrate finishing the task.' },
    ],
  }),
  buildScenario({
    scenarioId: 'supermarket-shopping', title: '在超市找商品', location: 'Supermarket', difficulty: 2,
    characters: ['leo', 'shopkeeper'], backgroundAsset: 'scenes/food.svg', learningGoals: ['Find products', 'Ask where something is', 'Check a shopping list'],
    vocabularyIds: ['places-town-05-supermarket', 'drinks-02-milk', 'food-01-apple'], usefulPatterns: ['Where can I find ...?', 'It is next to ...'],
    steps: [
      { speakerId: 'leo', text: 'Excuse me. Where can I find the milk?', correctReply: 'The milk is next to the juice.', distractors: ['Milk is my favorite drink.', 'The supermarket closes at nine.'], hint: 'Give a location.' },
      { speakerId: 'shopkeeper', text: 'Do you need anything else?', correctReply: 'Yes, I need three apples.', distractors: ['The apples are red and green.', 'I ate an apple yesterday.'], hint: 'Say what is still on the list.' },
      { speakerId: 'leo', text: 'I found everything on my list.', correctReply: 'Great! Let us go to the checkout.', distractors: ['The list is in my pocket.', 'We can cook dinner at home.'], hint: 'Choose the next shopping action.' },
    ],
  }),
  buildScenario({
    scenarioId: 'birthday-party', title: '過生日', location: 'Living Room', difficulty: 2,
    characters: ['mia', 'ben'], backgroundAsset: 'scenes/home.svg', learningGoals: ['Give birthday wishes', 'Offer a present', 'Invite a friend'],
    vocabularyIds: ['numbers-time-07-seven', 'family-people-14-friend', 'feelings-08-excited'], usefulPatterns: ['Happy birthday!', 'This is for you.'],
    steps: [
      { speakerId: 'ben', text: 'Today is my birthday!', correctReply: 'Happy birthday, Ben!', distractors: ['Good morning, teacher!', 'The cake is on the table.'], hint: 'Give a birthday wish.' },
      { speakerId: 'mia', text: 'This present is for you.', correctReply: 'Thank you! I love it.', distractors: ['I have a present at home.', 'Please put it near the window.'], hint: 'Thank Mia for the present.' },
      { speakerId: 'ben', text: 'Would you like some birthday cake?', correctReply: 'Yes, please. It looks delicious!', distractors: ['No, my birthday is in May.', 'The cake has seven candles.'], hint: 'Politely accept the cake.' },
    ],
  }),
]
