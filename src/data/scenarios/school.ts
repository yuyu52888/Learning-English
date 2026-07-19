import { buildScenario } from './buildScenario'

export const schoolScenarios = [
  buildScenario({
    scenarioId: 'classroom-greeting', title: '在教室打招呼', location: 'Classroom', difficulty: 1,
    characters: ['mia', 'teacher'], backgroundAsset: 'scenes/school.svg',
    learningGoals: ['Say hello', 'Introduce yourself', 'Say how you feel'],
    vocabularyIds: ['classroom-01-classroom', 'classroom-02-teacher', 'feelings-01-happy'],
    usefulPatterns: ['Hello! My name is ...', 'I am happy today.'],
    steps: [
      { speakerId: 'teacher', text: 'Good morning! What is your name?', correctReply: 'Good morning! My name is Mia.', distractors: ['Good night! See you tomorrow.', 'My favorite food is rice.'], hint: 'Start with Good morning.' },
      { speakerId: 'teacher', text: 'How are you today?', correctReply: 'I am happy, thank you.', distractors: ['I am eight years old.', 'It is in my backpack.'], hint: 'Choose a feeling.' },
      { speakerId: 'mia', text: 'Would you like to sit with me?', correctReply: 'Yes, thank you!', distractors: ['No, it is a pencil.', 'I sit at seven o’clock.'], hint: 'Accept the friendly invitation.' },
    ],
  }),
  buildScenario({
    scenarioId: 'borrow-school-things', title: '借鉛筆和橡皮擦', location: 'Classroom', difficulty: 1,
    characters: ['leo', 'classmate'], backgroundAsset: 'scenes/school.svg',
    learningGoals: ['Ask politely', 'Lend an item', 'Say thank you'],
    vocabularyIds: ['school-things-03-pencil', 'school-things-05-eraser', 'positions-phrases-19-please'],
    usefulPatterns: ['May I borrow ...?', 'Here you are.'],
    steps: [
      { speakerId: 'leo', text: 'Oh no! I cannot find my pencil.', correctReply: 'You can borrow my pencil.', distractors: ['Your pencil is very blue.', 'I draw after school.'], hint: 'Offer the item Leo needs.' },
      { speakerId: 'leo', text: 'May I borrow your eraser, too?', correctReply: 'Sure. Here you are.', distractors: ['The eraser is under there.', 'I borrowed a book yesterday.'], hint: 'Say yes politely.' },
      { speakerId: 'leo', text: 'Thank you for helping me.', correctReply: 'You are welcome.', distractors: ['Please open the window.', 'I need a ruler next.'], hint: 'Use the common reply to thank you.' },
    ],
  }),
  buildScenario({
    scenarioId: 'classmate-likes', title: '問同學喜歡什麼', location: 'Playground', difficulty: 2,
    characters: ['amy', 'classmate'], backgroundAsset: 'scenes/sports.svg',
    learningGoals: ['Ask about likes', 'Share a hobby', 'Invite a friend'],
    vocabularyIds: ['sports-hobbies-01-soccer', 'sports-hobbies-12-drawing', 'family-people-14-friend'],
    usefulPatterns: ['What do you like?', 'Do you want to ...?'],
    steps: [
      { speakerId: 'amy', text: 'What do you like to do after school?', correctReply: 'I like drawing after school.', distractors: ['I go to school by bus.', 'My drawing is on the desk.'], hint: 'Choose an activity you like.' },
      { speakerId: 'classmate', text: 'I like soccer. Do you play soccer?', correctReply: 'Yes, I play with my brother.', distractors: ['Yes, the ball is round.', 'No, soccer is in the kitchen.'], hint: 'Answer the yes-or-no question.' },
      { speakerId: 'amy', text: 'Do you want to play at recess?', correctReply: 'Yes! Let us play together.', distractors: ['Recess is at ten o’clock.', 'I want a glass of milk.'], hint: 'Accept the invitation.' },
    ],
  }),
  buildScenario({
    scenarioId: 'pack-school-bag', title: '幫 Mia 整理書包', location: 'Bedroom', difficulty: 2,
    characters: ['mia', 'parent'], backgroundAsset: 'scenes/home.svg',
    learningGoals: ['Follow packing instructions', 'Name school things', 'Check a list'],
    vocabularyIds: ['school-things-01-book', 'school-things-12-backpack', 'daily-routines-20-pack-my-bag'],
    usefulPatterns: ['Put ... in your bag.', 'I have everything.'],
    steps: [
      { speakerId: 'parent', text: 'Please put your book in the backpack.', correctReply: 'Okay. The book is in my backpack.', distractors: ['The book is on the television.', 'I read after dinner.'], hint: 'Say where the book is now.' },
      { speakerId: 'parent', text: 'Do you have a pencil and an eraser?', correctReply: 'Yes, they are in my pencil case.', distractors: ['Yes, my pencil is yellow.', 'No, I eat breakfast at home.'], hint: 'Confirm that both items are packed.' },
      { speakerId: 'mia', text: 'My school bag is ready!', correctReply: 'Great! You have everything.', distractors: ['The school bus is very big.', 'Please clean the bathroom.'], hint: 'Encourage Mia after the task.' },
    ],
  }),
]
