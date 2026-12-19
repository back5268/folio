import { courseProgress } from './path'
import { pathTo } from '../data/path'
import { localDate } from '../database/db'
export function startOfDay(at) {
  const d = new Date(at)
  d.setHours(0, 0, 0, 0)
  return +d
}
export function dueQueue(rows, now) {
  const day = startOfDay(now)
  const rank = (c) => (c.state === 3 ? 0 : c.due < day ? 1 : 2)
  return rows.filter((c) => c.due <= now).sort((a, b) => rank(a) - rank(b) || a.due - b.due)
}
export function wordGroups(words, cards, mistakes) {
  const counts = new Map()
  for (const m of mistakes) {
    const { wordId, lessonId } = m.question
    if (wordId && !lessonId) counts.set(wordId, (counts.get(wordId) || 0) + m.count)
  }
  const inReview = new Set(cards.filter((c) => c.state === 2).map((c) => c.id))
  return {
    unlearned: words.filter((w) => !inReview.has(w.id)),
    frequent: words.filter((w) => counts.get(w.id) >= 2),
  }
}
export function dailyPlan(
  {
    words,
    lessons,
    cards,
    reviews,
    mistakes,
    progress,
    attempts,
    course: currentCourse,
    spelled = new Set(),
  },
  prefs,
  now = Date.now(),
) {
  const { minutes, priority, reviewLimit, newLimit, oldRatio } = prefs
  const byId = new Map(words.map((w) => [w.id, w]))
  const learned = new Set(cards.map((c) => c.id))
  const history = reviews.filter((r) => localDate(r.at) === localDate(now) && !r.grammar)
  const todayNew = history.filter((r) => r.first).length
  const remaining = Math.max(0, reviewLimit - (history.length - todayNew))
  const due = dueQueue(
    cards.filter((c) => byId.has(c.id)),
    now,
  )
  const repeated = mistakes
    .filter((m) => !m.resolved)
    .sort((a, b) => b.count - a.count || b.at - a.at)
  const weak = new Set(wordGroups(words, cards, repeated).frequent.map((w) => w.id))
  const recent = attempts
    .filter((a) => a.total)
    .toSorted((a, b) => b.at - a.at)
    .slice(0, 3)
  const struggling =
    recent.length > 0 && recent.reduce((s, a) => s + a.correct / a.total, 0) / recent.length < 0.6
  const capacity = Math.max(1, Math.floor(minutes * 1.5))
  const old = due.slice(0, Math.min(remaining, capacity)).map((c) => byId.get(c.id))
  const grammarDue = dueQueue(
    cards.filter((c) => c.grammar && lessons.some((l) => l.id === c.id)),
    now,
  )
  const course = currentCourse ?? courseProgress(attempts, prefs, progress)
  const active = course.current
  const unit = active?.unit
  const grammar = lessons.find((l) => l.id === unit?.lessonId) ?? lessons[0]
  const unitWords = (unit?.wordIds ?? []).map((id) => byId.get(id)).filter(Boolean)
  const pending = unitWords.filter((w) => !active.checked.has(w.id))
  const known = pending.filter((w) => learned.has(w.id) || spelled.has(w.id))
  const score = (w) => Number(w.deckId === priority) + 2 * Number(weak.has(w.id))
  const candidates = pending
    .filter((w) => !learned.has(w.id) && !spelled.has(w.id))
    .sort((a, b) => score(b) - score(a))
  const quota = Math.max(
    0,
    Math.min(
      newLimit - todayNew,
      Math.floor(minutes / 2),
      Math.floor(capacity * (due.length ? 1 - oldRatio / 100 : 1)),
      capacity - old.length,
    ),
  )
  const fresh = candidates.slice(
    0,
    struggling ? Math.ceil(Math.min(candidates.length, quota) / 2) : quota,
  )
  const exercises = [...known, ...fresh].sort((a, b) => score(b) - score(a))
  const focus = repeated
    .filter(
      (m) => !m.history?.at(-1)?.correct && !['translation', 'transform'].includes(m.question.type),
    )
    .sort(
      (a, b) =>
        Number(b.question.lessonId === unit?.lessonId) -
        Number(a.question.lessonId === unit?.lessonId),
    )
    .slice(0, Math.min(5, Math.ceil(minutes / 10)))
  const plan = []
  function add(id, title, info, to, weight, ids) {
    plan.push({ id, title, info, to, weight, ids, courseId: unit?.id ?? course.level })
  }
  if (old.length)
    add(
      'den-han',
      'Ôn từ đến hạn',
      old.length + ' thẻ theo lịch',
      '/tu-vung/den-han/the',
      old.length / 2,
      old.map((w) => w.id),
    )
  const grammarQueue = grammarDue.slice(0, Math.ceil(minutes / 10))
  if (grammarQueue.length)
    add(
      'ngu-phap',
      'Ôn nhanh ngữ pháp',
      grammarQueue.length + ' bài đến hạn',
      '/on-tap/ngu-phap',
      grammarQueue.length,
      grammarQueue.map((c) => c.id),
    )
  if (focus.length)
    add(
      'loi-sai',
      'Sửa lỗi gần đây',
      focus.length + ' câu · ' + focus[0].topic,
      pathTo('hom-nay', 'sua-loi'),
      2,
      focus.map((m) => m.id),
    )
  const reviewOnly = old.length >= capacity
  if (!reviewOnly && unit) {
    if (fresh.length)
      add(
        'tu-moi',
        'Học từ mới',
        fresh.length + ' từ · ' + unit.title,
        '/tu-vung/tu-moi/the',
        fresh.length * 0.55,
        fresh.map((w) => w.id),
      )
    const step = (stage, title, info, weight, words) =>
      add(
        stage,
        title,
        info,
        pathTo(unit.id, stage),
        weight,
        words?.map((w) => w.id),
      )
    if (exercises.length)
      step(
        'goi-nho',
        'Viết từ theo nghĩa',
        exercises.length + ' từ · Việt → Anh',
        exercises.length * 0.55,
        exercises,
      )
    const ready = exercises.length === pending.length && unitWords.length === unit.wordIds.length
    if (!active.grammar && (ready || !exercises.length || minutes >= 20))
      step('ngu-phap-unit', 'Ngữ pháp và bài tập', grammar?.title || unit.pattern, 5)
    if (ready) {
      if (!active.sentences) step('dat-cau', 'Đặt câu', unit.subtitle, 4)
      if (!active.review) step('kiem-tra', 'Kiểm tra cuối Unit', unit.title + ' · đạt từ 80%', 5)
    } else if (exercises.length)
      step('cuoi-buoi', 'Kiểm tra cuối buổi', 'Ôn lại nhóm từ vừa học', 3, exercises)
  } else if (!reviewOnly && !course.done) {
    add(
      'tong-hop',
      'Kiểm tra tổng hợp ' + course.level,
      'Đạt từ 80% để hoàn thành cấp độ',
      pathTo(course.level, 'tong-hop'),
      12,
    )
  }
  if (!plan.length) {
    if (course.done && course.level === 'TOEIC')
      add('toeic', 'Luyện TOEIC', 'Chọn Part 5, Part 6 hoặc mini test', '/on-tap/toeic', 10)
    else
      add(
        'thu-vien',
        course.done ? 'Chọn mục tiêu tiếp theo' : 'Xem lại lộ trình',
        course.done
          ? 'Đã hoàn thành ' + course.level
          : 'Kiểm tra nhanh hoặc học tiếp khi có lượt mới',
        '/lo-trinh',
        1,
      )
  }
  let left = minutes,
    weight = plan.reduce((s, p) => s + p.weight, 0)
  plan.forEach((p, i) => {
    p.minutes = Math.max(
      1,
      Math.min(left - (plan.length - i - 1), Math.round((left * p.weight) / weight)),
    )
    left -= p.minutes
    weight -= p.weight
  })
  return {
    plan,
    due,
    old,
    fresh,
    grammar,
    grammarDue,
    remaining,
    exercises,
    todayNew,
    course,
    struggling,
    unitWords,
    focus,
  }
}
