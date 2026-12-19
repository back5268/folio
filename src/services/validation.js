import { cefr, levelIds, unitById } from '../data/path.js'
import { z } from 'zod'
import { instructions, roleInfo } from '../data/curriculum.js'
import { normalize } from './practice.js'
const s = z.string(),
  t = s.trim().min(1),
  n = z.number(),
  b = z.boolean(),
  strings = z.array(s)
export const id = t
  .regex(/^[a-zA-Z0-9][\w.-]{0,199}$/)
  .refine((v) => !(v in Object.prototype), 'ID không hợp lệ')
const pair = z.tuple([t, s])
const stamp = n.int().min(0).max(8640000000000000)
const row = {
  id,
  position: n.optional(),
  createdAt: n.optional(),
  updatedAt: n.optional(),
  deletedAt: n.optional(),
}
const item = z.object({
  en: t,
  meaning: t,
  ipa: z.object({ us: s, uk: s }),
  part: s,
  topic: s,
  tags: strings,
  level: s,
  example: s,
  translation: s,
  collocation: s,
  notes: s,
  family: strings,
  definition: s,
  synonyms: strings,
  antonyms: strings,
  examples: z.array(pair),
  meanings: strings,
})
export const incomingWord = item.partial().required({ en: true, meaning: true })
const word = item.extend({ ...row, deckId: id, favorite: b, createdAt: n })
const deck = z.object({ ...row, title: t, level: s, subtitle: s, cover: s })
const question = z
  .object({
    id,
    number: n.int().min(1).max(4).optional(),
    deckId: id.optional(),
    prompt: t,
    answer: t,
    options: strings.nullish(),
    type: s.optional(),
    alternatives: strings.optional(),
    explanation: t,
    instruction: s.optional(),
    hint: s.optional(),
    clue: s.optional(),
    requiredWord: t.optional(),
    wordId: id.nullish(),
    lessonId: id.nullish(),
    topic: s.optional(),
    level: s.optional(),
    translation: s.optional(),
    passage: t.optional(),
    passageId: id.optional(),
    part: z.union([z.literal(5), z.literal(6)]).optional(),
    tokens: strings.optional(),
  })
  .refine(
    (q) =>
      !q.options ||
      (q.options.length >= 2 &&
        q.options.includes(q.answer) &&
        q.options.every((o) => o.trim()) &&
        new Set(q.options.map(normalize)).size === q.options.length),
    'Kiểm tra lựa chọn trùng hoặc thiếu đáp án đúng.',
  )
export const toeicSchema = question.refine(
  (q) =>
    q.options?.length === 4 &&
    q.topic &&
    q.level &&
    q.translation &&
    q.lessonId &&
    q.wordId &&
    (q.part === 5 ||
      (q.part === 6 &&
        q.number &&
        q.passage &&
        q.passageId &&
        q.passage.includes('[' + q.number + ']'))),
  'Cần 4 đáp án, chủ đề, trình độ, bản dịch, bài học, từ liên quan và đoạn văn cho Part 6.',
)
export const lessonSchema = z
  .object({
    ...row,
    title: t,
    level: t,
    group: t,
    minutes: n.positive(),
    goal: t,
    theory: t,
    formula: t,
    use: t,
    cue: t,
    comparison: t,
    example: pair,
    parts: z.array(z.tuple([t, z.enum(Object.keys(roleInfo)), t, id.nullish(), s.optional()])),
    translation: s,
    mistake: z.tuple([t, t, t]),
    summary: t,
    questions: z.array(question).min(1),
    subtitle: s,
    examples: z.array(pair).min(1).optional(),
    final: z.array(question).optional(),
    prerequisite: s.optional(),
    builtin: b.optional(),
  })
  .refine((l) => {
    const items = [...l.questions, ...(l.final || [])]
    return (
      new Set(items.map((q) => q.id)).size === items.length &&
      items.every(
        (q) =>
          q.lessonId === l.id &&
          Object.hasOwn(instructions, q.type) &&
          (!['translation', 'transform'].includes(q.type) || !q.options),
      )
    )
  }, 'Cần ID riêng, liên kết bài và dạng câu đúng.')
export const questionSchema = question
const entry = z.object({ id: t, at: n, correct: b, value: s, answer: t })
const answer = z.object({ correct: b, value: s, question })
const card = z
  .object({
    id,
    grammar: b,
    due: stamp,
    last_review: stamp,
    stability: n.nonnegative(),
    difficulty: n.nonnegative(),
    state: n.int().min(0).max(3),
    scheduledDays: n.nonnegative(),
    reps: n.int().nonnegative(),
    lapses: n.int().nonnegative(),
    learningStep: n.int().nonnegative(),
    stabilityFast: n.nonnegative(),
    scheduleStatus: z.enum(['new', 'learning', 'review', 'relearning']),
    dueAt: stamp,
    lastReviewAt: stamp,
    cardId: id,
  })
  .refine(
    (c) =>
      c.cardId === c.id &&
      c.due === c.dueAt &&
      c.last_review === c.lastReviewAt &&
      c.due >= c.last_review &&
      c.scheduleStatus === ['new', 'learning', 'review', 'relearning'][c.state],
  )
const review = z
  .object({
    id: t,
    at: stamp,
    cardId: id,
    first: b,
    grammar: b,
    rating: n.int().min(1).max(4),
    due: n,
    log: z.object({ cardId: id, reviewTime: stamp, dueAt: stamp, state: n, rating: n }),
  })
  .refine(
    (r) => r.cardId === r.log.cardId && r.at === r.log.reviewTime && r.log.rating === r.rating,
  )
const url = t.regex(/^\/(?:tu-vung|ngu-phap|on-tap|lo-trinh)(?:\/[\w.-]+){0,3}$/)
const quiz = z
  .object({
    subset: b.optional(),
    items: z.array(question).min(1),
    answers: z.array(answer),
    run: t,
    draft: s.optional(),
    checked: b.optional(),
    assessing: b.optional(),
    started: stamp,
  })
  .refine(
    (v) =>
      (v.answers.length < v.items.length && (!v.checked || v.answers.length > 0)) ||
      (v.answers.length === v.items.length && v.checked === true),
  )
const matching = z
  .object({
    words: z.array(word).min(1),
    order: z.array(word),
    matched: strings,
    offset: n.int().nonnegative(),
    errors: n.int().nonnegative(),
  })
  .refine((v) => v.offset < v.words.length && v.order.length <= 5)
const flash = z.object({
  run: t,
  ratings: z.record(s, n.int().min(1).max(4)),
  order: strings.nullable(),
  at: s.nullable(),
  starOnly: b,
  ids: strings.optional(),
  extra: b.optional(),
})
const exam = z
  .object({
    test: z.array(question).min(1),
    mode: z.enum(['learn', 'test']),
    values: z.record(s, s),
    flags: strings,
    checked: strings,
    index: n.int().nonnegative(),
    run: t,
    started: stamp,
    deadline: stamp.nullable(),
  })
  .refine((v) => v.index < v.test.length)
const bookmark = z
  .object({ id: url, updatedAt: stamp, value: z.unknown() })
  .refine(({ id, value }) => {
    if (id.startsWith('/lo-trinh/') && value?.test) return exam.safeParse(value).success
    if (id.endsWith('/the')) return flash.safeParse(value).success
    if (id.endsWith('/ghep')) return matching.safeParse(value).success
    if (id === '/on-tap/toeic')
      return (
        exam.safeParse(value).success && value.test.every((q) => toeicSchema.safeParse(q).success)
      )
    if (id.startsWith('/tu-vung/') && id.endsWith('/kiem-tra') && value?.test)
      return exam.safeParse(value).success
    if (id.startsWith('/ngu-phap/') && !/(luyen-tap|kiem-tra)$/.test(id)) return value === true
    return quiz.safeParse(value).success
  })
const session = z
  .object({
    id,
    startedAt: stamp,
    minutes: n.nonnegative(),
    seconds: n.nonnegative(),
    days: z.record(s, n.nonnegative()).optional(),
    status: z.enum(['active', 'paused', 'done']),
    plan: z.array(
      z.object({
        title: t,
        to: url,
        id: t,
        minutes: n,
        info: s,
        ids: strings.optional(),
        courseId: id.optional(),
      }),
    ),
    index: n.int().nonnegative().optional(),
    completed: z.array(n).optional(),
    visited: strings.optional(),
    path: url.optional(),
    free: b.optional(),
  })
  .refine(
    (r) => r.status === 'done' || (!r.free && r.completed && r.path && r.index < r.plan.length),
  )
const config = z.object({
  start: z.enum(cefr).optional(),
  target: z.enum(levelIds).optional(),
  sound: b.optional(),
  volume: n.min(0).max(100).optional(),
  theme: z.enum(['pine', 'iris', 'clay', 'mist']),
  minutes: z.union([10, 20, 30, 45, 60].map((v) => z.literal(v))),
  scale: n.min(90).max(120),
  speed: n,
  rate: n,
  accent: z.enum(['us', 'uk']),
  axis: z.enum(['x', 'y']),
  voice: s.optional(),
  autoSpeak: b,
  reverse: b,
  reduce: b,
  newLimit: n.int().nonnegative(),
  reviewLimit: n.int().nonnegative(),
  priority: s,
  oldRatio: n.min(0).max(100),
})
export const schemas = {
  decks: deck,
  words: word,
  lessons: lessonSchema,
  questions: toeicSchema,
  cards: card,
  reviews: review,
  answers: answer.extend({ id: t, at: n, questionId: id, topic: t }),
  attempts: z.object({
    id: t,
    at: n,
    title: t,
    detail: s,
    courseId: id.optional(),
    kind: s.optional(),
    produced: b.optional(),
    recalled: z.array(id).optional(),
    subset: b.optional(),
    correct: n.optional(),
    total: n.optional(),
    lessonId: id.optional(),
  }),
  progress: z.object({
    id,
    studiedOn: strings.optional(),
    visited: z.array(n.int().min(0).max(5)).optional(),
    theory: b.optional(),
    practiced: b.optional(),
    notes: s.optional(),
    favorite: b.optional(),
    step: n.int().min(0).max(5).optional(),
    final: n.optional(),
    correct: n.optional(),
    wrong: n.optional(),
    last: n.optional(),
    best: n.optional(),
    first: n.optional(),
    count: n.optional(),
  }),
  mistakes: z.object({
    id,
    question,
    at: n,
    value: s,
    count: n.positive(),
    topic: t,
    resolved: b,
    history: z.array(entry),
  }),
  bookmarks: bookmark,
  settings: z.union([
    z.object({ id: z.literal('preferences'), value: config }),
    z.object({ id: z.literal('savedQuestions'), value: strings }),
  ]),
  sessions: session,
}
export function validatePassages(questions) {
  const groups = Object.values(
    Object.groupBy(
      questions.filter((q) => q.part === 6),
      (q) => q.passageId,
    ),
  )
  for (const group of groups) {
    if (
      group.length !== 4 ||
      ![1, 2, 3, 4].every((i) =>
        group.some(
          (q) =>
            q.number === i &&
            q.passage === group[0].passage &&
            q.passage.split('[' + i + ']').length === 2,
        ),
      )
    )
      throw Error('Mỗi đoạn Part 6 cần đủ bốn câu đánh số từ 1 đến 4 và cùng nội dung đoạn.')
  }
}
export function validateReviews(cards, reviews) {
  if (!Array.isArray(cards) || !Array.isArray(reviews)) throw Error('Cần thẻ và lịch sử ôn.')
  const grouped = Object.groupBy(reviews, (r) => r.cardId)
  const ids = new Set(cards.map((c) => c.id))
  if (ids.size !== cards.length || new Set(reviews.map((r) => r.id)).size !== reviews.length)
    throw Error('Trùng ID lịch ôn.')
  for (const r of reviews)
    if (!review.safeParse(r).success || !ids.has(r.cardId)) throw Error('Lịch sử ôn không hợp lệ.')
  for (const c of cards) {
    const list = grouped[c.id] || []
    if (
      !card.safeParse(c).success ||
      !list.some((r) => r.at === c.last_review && r.due === c.due) ||
      list.some((r) => r.grammar !== c.grammar)
    )
      throw Error('Thẻ không khớp lịch sử ôn.')
  }
}
export function checkBackup(payload, names) {
  if (payload.format !== 'folio-backup' || payload.version !== 2 || !payload.tables)
    throw Error('Bản sao lưu không đúng định dạng Folio phiên bản 2.')
  const { tables } = payload,
    ids = {}
  for (const name of names) {
    if (!Array.isArray(tables[name])) throw Error('Thiếu bảng ' + name)
    const set = (ids[name] = new Set())
    for (const [i, record] of tables[name].entries()) {
      const result = schemas[name].safeParse(record)
      if (!result.success)
        throw Error(
          'Dữ liệu không hợp lệ tại ' +
            name +
            ' · dòng ' +
            (i + 1) +
            ' · ' +
            result.error.issues[0].path.join('.'),
        )
      if (set.has(record.id)) throw Error('ID trùng trong ' + name)
      set.add(record.id)
    }
  }
  for (const w of tables.words) if (!ids.decks.has(w.deckId)) throw Error('Từ thiếu bộ nguồn.')
  if (tables.sessions.filter((s) => s.status !== 'done').length > 1)
    throw Error('Có nhiều buổi học đang mở. Hãy kết thúc buổi hiện tại trước khi hợp nhất.')
  for (const p of tables.progress) if (!ids.lessons.has(p.id)) throw Error('Tiến độ thiếu bài học.')
  const courseExists = (key) => levelIds.includes(key) || Object.hasOwn(unitById, key)
  for (const a of tables.attempts) {
    if (!a.courseId) continue
    const words = unitById[a.courseId]?.wordIds ?? []
    if (
      !courseExists(a.courseId) ||
      !Number.isInteger(a.total) ||
      a.total <= 0 ||
      !Number.isInteger(a.correct) ||
      a.correct < 0 ||
      a.correct > a.total ||
      (a.recalled &&
        (a.recalled.length > a.correct ||
          a.recalled.some((id) => !words.includes(id) || !ids.words.has(id))))
    )
      throw Error('Kết quả không khớp lộ trình.')
  }
  for (const session of tables.sessions)
    for (const step of session.plan) {
      if (step.courseId && !courseExists(step.courseId)) throw Error('Kế hoạch thiếu Unit.')
    }
  const questions = new Set(ids.questions)
  for (const lesson of tables.lessons) {
    if (ids.words.has(lesson.id) || lesson.parts.some((p) => p[3] && !ids.words.has(p[3])))
      throw Error('Liên kết từ trong bài học không hợp lệ.')
    for (const q of [...lesson.questions, ...(lesson.final || [])]) {
      if (questions.has(q.id) || (q.wordId && !ids.words.has(q.wordId)))
        throw Error('ID hoặc liên kết câu hỏi không hợp lệ.')
      questions.add(q.id)
    }
  }
  for (const q of tables.questions)
    if (!ids.words.has(q.wordId) || !ids.lessons.has(q.lessonId))
      throw Error('Liên kết câu TOEIC không hợp lệ.')
  validatePassages(tables.questions)
  validateReviews(tables.cards, tables.reviews)
  for (const c of tables.cards)
    if (!(c.grammar ? ids.lessons : ids.words).has(c.id)) throw Error('Thẻ ôn thiếu nguồn.')
  for (const r of tables.reviews) if (!ids.cards.has(r.cardId)) throw Error('Lượt ôn thiếu thẻ.')
  return tables
}
