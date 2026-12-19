import { decks, allWords, wordById } from '../src/data/vocabulary.js'
import { lessons, roles } from '../src/data/grammar.js'
import { instructions, relatedLessons } from '../src/data/curriculum.js'
import bank from '../src/data/toeic.json' with { type: 'json' }
import { normalize, blankSentence } from '../src/services/practice.js'
import { lessonSchema, toeicSchema } from '../src/services/validation.js'
import { units, levels, unitsFor } from '../src/data/path.js'
import prompts from '../src/data/unitQuestions.json' with { type: 'json' }
import { illustrations, scenarios, models } from '../src/data/scenarios.js'
import { includesWord } from '../src/services/courseActivities.js'
const errors = []
const check = (value, label) => {
  if (!value) errors.push(label)
}
const seen = new Set()
function unique(item) {
  check(item.id && !seen.has(item.id), 'ID trống hoặc trùng · ' + item.id)
  seen.add(item.id)
}
const questions = []
check(decks.length >= 10 && allWords.length >= 200, 'Thiếu bộ hoặc từ')
for (const d of decks) {
  unique(d)
  check(d.title && d.subtitle && d.words.length >= 20, d.id + ' · số từ hoặc tên')
  for (const w of d.words) {
    unique(w)
    check(
      [w.en, w.meaning, w.part, w.example, w.translation, w.collocation].every((v) => v?.trim()),
      w.id + ' · thiếu trường',
    )
    check(
      [w.ipa?.us, w.ipa?.uk].every((v) => /^\/[^/]+\/$/u.test(v)),
      w.id + ' · IPA',
    )
    check(blankSentence(w), w.id + ' · ví dụ không tạo được câu điền từ')
  }
}
check(lessons.length >= 20, 'Thiếu bài học')
for (const l of lessons) {
  unique(l)
  check(lessonSchema.safeParse(l).success, l.id + ' · cấu trúc bài')
  check(
    l.questions.length >= 5 &&
      l.final?.length &&
      l.parts.length &&
      l.examples.length >= 3 &&
      l.examples.every((pair) => pair.every((s) => s.trim())),
    l.id + ' · thiếu bài tập hoặc ví dụ',
  )
  for (const [text, role, why, wordId, meaning] of l.parts) {
    check(text && roles[role] && why && meaning, l.id + ' · phân tích câu ' + text)
    if (wordId) check(Object.hasOwn(wordById, wordId), wordId + ' · liên kết từ')
  }
  for (const q of [...l.questions, ...l.final]) {
    check(Object.hasOwn(instructions, q.type) && l.id === q.lessonId, q.id + ' · dạng hoặc bài')
    questions.push(q)
  }
}
for (const [wordId, linked] of Object.entries(relatedLessons)) {
  check(
    Object.hasOwn(wordById, wordId) && linked.every((id) => lessons.some((l) => l.id === id)),
    'Liên kết bổ sung · ' + wordId,
  )
}
const p5 = bank.filter((q) => q.part === 5),
  p6 = bank.filter((q) => q.part === 6)
check(
  p5.length >= 100 && new Set(p5.map((q) => q.topic)).size >= 14,
  'Thiếu câu hoặc chủ đề Part 5',
)
check(new Set(p5.map((q) => normalize(q.prompt))).size === p5.length, 'Trùng nội dung Part 5')
const groups = Object.values(Object.groupBy(p6, (q) => q.passageId))
check(groups.length >= 10, 'Thiếu đoạn Part 6')
for (const group of groups)
  check(
    group.length === 4 &&
      [1, 2, 3, 4].every((i) =>
        group.some(
          (q) =>
            q.number === i &&
            q.passage === group[0].passage &&
            q.passage.split('[' + i + ']').length === 2,
        ),
      ),
    group[0].id + ' · lỗi đoạn văn',
  )
for (const q of [...questions, ...bank]) {
  unique(q)
  check(q.prompt && q.answer && q.explanation && q.topic && q.level, q.id + ' · thiếu nội dung')
  if (q.options)
    check(
      q.options.includes(q.answer) && q.options.length === new Set(q.options.map(normalize)).size,
      q.id + ' · đáp án',
    )
  check((!q.part && !q.wordId) || Object.hasOwn(wordById, q.wordId), q.id + ' · liên kết từ')
  check(
    lessons.some((l) => l.id === q.lessonId),
    q.id + ' · liên kết bài',
  )
  if (q.part) check(toeicSchema.safeParse(q).success, q.id + ' · cấu trúc TOEIC')
}
const promptsOfLessons = new Set(questions.map((q) => normalize(q.prompt)))
check(promptsOfLessons.size === questions.length, 'Trùng câu ngữ pháp')
check(
  allWords.every((w) => levels.some((l) => l.id === w.level)),
  'Thiếu cấp độ từng từ',
)
const texts = new Set()
let shared = 0
for (const u of units) {
  unique(u)
  check(
    lessons.some((l) => l.id === u.lessonId),
    'Bài ' + u.id,
  )
  check(u.wordIds.length === new Set(u.wordIds).size, 'Trùng từ ' + u.id)
  for (const id of u.wordIds) check(Object.hasOwn(wordById, id) && wordById[id].level, 'Từ ' + id)
  check(prompts[u.id]?.length === 5, u.id + ' thiếu câu')
  const [target, prompt, answer] = scenarios[u.id] ?? []
  check(
    u.wordIds.includes(target) && prompt && includesWord(answer, wordById[target].en),
    'Yêu cầu đặt câu ' + u.id,
  )
  check(
    illustrations[u.id]?.every(Boolean) &&
      models[u.id]?.every(Boolean) &&
      new Set([answer, illustrations[u.id][0], models[u.id][0]]).size === 3,
    u.id + ' · ví dụ hoặc đáp án trùng',
  )
  for (const [prompt] of prompts[u.id] || []) {
    if (!promptsOfLessons.has(normalize(prompt))) continue
    shared++
    check(
      lessons.find((l) => l.id === u.lessonId)?.questions.some((q) => q.prompt === prompt),
      u.id + ' · câu trùng ngoài bài liên kết',
    )
  }
  for (const [prompt, why, ...options] of prompts[u.id] || []) {
    check(
      prompt.split('___').length === 2 &&
        why &&
        options.length >= 2 &&
        new Set(options.map(normalize)).size === options.length &&
        !texts.has(normalize(prompt)),
      u.id + ' · ' + prompt,
    )
    texts.add(normalize(prompt))
  }
}
console.log(
  texts.size,
  'câu điền khuyết theo Unit ·',
  shared,
  'dùng chung với bài ngữ pháp ·',
  questions.length + texts.size - shared,
  'đề bài phân biệt giữa hai nhóm.',
)
for (const { id } of levels) {
  const items = unitsFor(id)
  const count = (arr) => arr.filter((x) => x.level === id).length
  console.log(
    id,
    items.length,
    'Unit ·',
    new Set(items.flatMap((u) => u.wordIds)).size,
    'từ trong Unit ·',
    id === 'TOEIC'
      ? 'nhánh Reading riêng'
      : count(allWords) +
          ' từ theo nghĩa · ' +
          count(lessons) +
          ' bài · ' +
          count(bank) +
          ' câu TOEIC',
  )
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else
  console.log(
    decks.length +
      ' bộ / ' +
      allWords.length +
      ' từ / ' +
      lessons.length +
      ' bài / ' +
      questions.length +
      ' câu ngữ pháp / ' +
      p5.length +
      ' câu Part 5 / ' +
      groups.length +
      ' đoạn và ' +
      p6.length +
      ' câu Part 6.',
  )
