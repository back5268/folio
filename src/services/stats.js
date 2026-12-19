import { localDate } from '../database/db'
import { startOfDay } from './plan'
export function breakdown(answers, field = 'topic') {
  const entries = Object.entries(
    Object.groupBy(answers, (a) =>
      field === 'type' ? a.question.instruction || a.question.type : a.topic || a.question.topic,
    ),
  )
  return entries
    .map(([name, rows]) => ({
      name,
      count: rows.length,
      correct: rows.filter((a) => a.correct).length,
    }))
    .sort((a, b) => a.correct / a.count - b.correct / b.count)
}
export function analytics(
  { words, lessons, cards, reviews, answers, progress, mistakes, sessions, attempts },
  now = Date.now(),
) {
  const dictionary = new Map(words.map((w) => [w.id, w]))
  const known = cards.filter((c) => dictionary.has(c.id))
  const due = known.filter((c) => c.due <= now)
  const overdue = due.filter((c) => c.due < startOfDay(now))
  const repeated = reviews.filter((r) => !r.first && !r.grammar)
  const grammar = answers.filter((a) => a.lessonId && !a.question.part)
  const studied = progress.filter((p) => p.step !== undefined)
  const weak = mistakes.filter((m) => !m.resolved).sort((a, b) => b.count - a.count)
  const activity = {}
  for (const s of sessions)
    for (const [day, n] of Object.entries(s.days || {})) activity[day] = (activity[day] || 0) + n
  for (const a of [...answers, ...reviews, ...attempts]) activity[localDate(a.at)] ??= 0
  const daysAgo = (i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    return localDate(d)
  }
  const days = Array.from({ length: 30 }, (_, i) => daysAgo(i))
  let streak = 0
  for (let i = activity[days[0]] === undefined ? 1 : 0; activity[daysAgo(i)] !== undefined; i++)
    streak++
  const period = (n) => ({
    count: days.slice(0, n).filter((d) => d in activity).length,
    seconds: days.slice(0, n).reduce((s, d) => s + (activity[d] || 0), 0),
  })
  const rate = (a, b) => (b ? Math.round((a * 100) / b) + '%' : 'Chưa đủ dữ liệu')
  const upcoming = Object.entries(
    Object.groupBy(
      cards.filter((c) => c.due > now && (dictionary.has(c.id) || c.grammar)),
      (c) => localDate(c.due),
    ),
  ).sort(([a], [b]) => a.localeCompare(b))
  const forgotten = Object.entries(
    Object.groupBy(
      reviews.filter((r) => !r.first && !r.grammar && r.rating === 1),
      (r) => r.cardId,
    ),
  )
    .filter(([, v]) => v.length > 1)
    .map(([id, v]) => (dictionary.get(id)?.en || id) + ' × ' + v.length)
  return {
    vocabulary: {
      'Tổng số từ': words.length,
      'Chưa học': words.length - known.length,
      'Đang học': known.filter((c) => c.state === 1).length,
      'Đang ôn': known.filter((c) => c.state === 2).length,
      'Học lại': known.filter((c) => c.state === 3).length,
      'Đến hạn': due.length,
      'Quá hạn từ hôm trước': overdue.length,
      'Nhớ khi ôn lại': rate(repeated.filter((r) => r.rating !== 1).length, repeated.length),
    },
    grammar: {
      'Tổng số bài': lessons.length,
      'Đang học': studied.filter((p) => p.final === undefined).length,
      'Đã kiểm tra': studied.filter((p) => p.final !== undefined).length,
      'Cần ôn': studied.filter((p) => p.last < 80).length,
      'Trả lời đúng': rate(grammar.filter((a) => a.correct).length, grammar.length),
    },
    week: period(7),
    month: period(30),
    today: period(1),
    days: Object.keys(activity).length,
    streak,
    upcoming,
    forgotten,
    types: breakdown(answers, 'type').filter((g) => g.count !== g.correct),
    topics: breakdown(grammar).filter((g) => g.count !== g.correct),
    confusion: weak
      .filter((m) => m.count > 1 && m.question.wordId && !m.question.lessonId)
      .map(
        (m) =>
          m.question.prompt + ' → ' + (m.value || 'Bỏ qua') + ' · ' + m.topic + ' × ' + m.count,
      ),
  }
}
export function dayReport(data, day) {
  const onDay = (r) => localDate(r.at) === day
  const reviews = data.reviews.filter(onDay),
    answers = data.answers.filter(onDay),
    attempts = data.attempts.filter(onDay)
  const ids = new Set([
    ...answers.filter((a) => !a.lessonId).map((a) => a.wordId),
    ...reviews.map((r) => r.cardId),
  ])
  const grammar = new Set([
    ...answers.filter((a) => !a.question.part).map((a) => a.lessonId),
    ...reviews.filter((r) => r.grammar).map((r) => r.cardId),
    ...attempts.map((a) => a.lessonId),
    ...data.progress.filter((p) => p.studiedOn?.includes(day)).map((p) => p.id),
  ])
  const lessons = data.lessons.filter((l) => grammar.has(l.id))
  const learned = data.words.filter((w) => ids.has(w.id))
  const cards = new Map(data.cards.map((c) => [c.id, c]))
  return {
    day,
    topics: [
      ...new Set([
        ...answers.map((a) => a.topic),
        ...lessons.map((l) => l.title),
        ...learned.map((w) => w.topic || w.deckId),
      ]),
    ],
    added: data.words.filter((w) => localDate(w.createdAt) === day),
    learned,
    weak: learned.filter((w) => cards.get(w.id)?.state !== 2),
    repeated: data.mistakes.filter(
      (m) => m.count > 1 && m.history.some((r) => !r.correct && onDay(r)),
    ),
    lessons,
    errors: breakdown(answers.filter((a) => !a.correct)),
    answers,
    attempts,
    reviews,
    progress: data.progress,
    upcoming: data.cards.toSorted((a, b) => a.due - b.due),
  }
}
