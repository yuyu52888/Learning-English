import type { PhonicsLesson } from '../../types'

export const phonicsLessons: PhonicsLesson[] = [
  {
    id: 'names-and-sounds', titleEn: 'Names and Sounds', titleZhTw: '字母名稱和聲音不一樣', stage: 1,
    soundIds: ['sound-b', 'short-a', 'sound-m'], activityTypes: ['sound-picture', 'listen-word'], prerequisites: [],
    learningGoals: ['知道字母名稱用來叫出字母', '知道字母在單字中可能發出不同聲音', '能用範例單字比較聲音'],
    reward: { stars: 3, coins: 6 }, estimatedMinutes: 3,
  },
  {
    id: 'common-consonants', titleEn: 'Common Consonants', titleZhTw: '常見子音聲音', stage: 2,
    soundIds: ['sound-b', 'sound-c', 'sound-d', 'sound-f', 'sound-g', 'sound-h', 'sound-j', 'sound-k', 'sound-l', 'sound-m', 'sound-n', 'sound-p', 'sound-q', 'sound-r', 'sound-s', 'sound-t', 'sound-v', 'sound-w', 'sound-x', 'sound-y', 'sound-z'],
    activityTypes: ['same-initial', 'sound-picture'], prerequisites: ['names-and-sounds'],
    learningGoals: ['從兩個單字聽出共同開頭音', '知道 C、G、X、Y 有不同用法', '不把字母名稱當作自然發音'],
    reward: { stars: 4, coins: 8 }, estimatedMinutes: 5,
  },
  {
    id: 'short-vowels', titleEn: 'Five Short Vowels', titleZhTw: '五個短母音', stage: 3,
    soundIds: ['short-a', 'short-e', 'short-i', 'short-o', 'short-u'], activityTypes: ['short-vowel-sort', 'sound-picture'], prerequisites: ['names-and-sounds'],
    learningGoals: ['辨認 a、e、i、o、u 的常見短母音', '用生活單字比較母音', '知道母音也可能有其他聲音'],
    reward: { stars: 5, coins: 10 }, estimatedMinutes: 5,
  },
  {
    id: 'initial-sounds', titleEn: 'Beginning Sounds', titleZhTw: '找出單字開頭音', stage: 4,
    soundIds: ['sound-b', 'sound-c', 'sound-d', 'sound-f', 'sound-m', 'sound-p', 'sound-s', 'sound-t'], activityTypes: ['same-initial', 'q-mission'], prerequisites: ['common-consonants'],
    learningGoals: ['聽出單字的第一個聲音', '找出有相同開頭音的單字', '用圖片協助聲音和意思連結'],
    reward: { stars: 4, coins: 8 }, estimatedMinutes: 4,
  },
  {
    id: 'cvc-blending', titleEn: 'CVC Blending', titleZhTw: '三個字母的簡單拼讀', stage: 5,
    soundIds: ['short-a', 'short-e', 'short-i', 'short-o', 'short-u'], activityTypes: ['cvc-spell', 'picture-spelling'], prerequisites: ['short-vowels', 'initial-sounds'],
    learningGoals: ['依序看第一個子音、短母音和最後子音', '從分段聲音連到完整單字', '拼出 12 個 CVC 單字'],
    reward: { stars: 6, coins: 12 }, estimatedMinutes: 6,
  },
  {
    id: 'listen-and-match', titleEn: 'Listen and Match', titleZhTw: '聽音辨字與圖片配對', stage: 6,
    soundIds: ['short-a', 'short-e', 'short-i', 'short-o', 'short-u'], activityTypes: ['listen-word', 'sound-picture', 'q-mission'], prerequisites: ['cvc-blending'],
    learningGoals: ['只靠英文聲音選出單字', '把聲音、拼字、圖片和意思連起來', '能重播後再作答'],
    reward: { stars: 6, coins: 12 }, estimatedMinutes: 5,
  },
]

export const phonicsLessonById = new Map(phonicsLessons.map((lesson) => [lesson.id, lesson]))
