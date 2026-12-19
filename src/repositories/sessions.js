import { unitById } from '../data/path'
import { db, uid, localDate } from '../database/db'
export const activeSession = () => db.sessions.filter((s) => s.status !== 'done' && !s.free).last()
const courseQueue = (path) => /^\/lo-trinh\/[^/]+\/(goi-nho|sua-loi|cuoi-buoi)$/.test(path)
const isPlanned = (path) => /^\/tu-vung\/(tu-moi|den-han|van-dung)\//.test(path)
export function startSession(plan, minutes, index = 0) {
  return db.transaction('rw', db.sessions, db.bookmarks, async () => {
    if (await activeSession()) throw Error('Đã có buổi học đang mở.')
    const row = {
      id: uid(),
      startedAt: Date.now(),
      seconds: 0,
      days: {},
      minutes,
      status: 'active',
      plan,
      index,
      path: plan[index].to,
      completed: [],
    }
    // Only the temporary queues belong to the plan. Regular decks retain their bookmarks.
    await db.bookmarks
      .filter(
        (b) => isPlanned(b.id) && plan.some((step) => b.id.startsWith('/tu-vung/' + step.id + '/')),
      )
      .delete()
    // A short session can have a different set of questions from a standalone exercise.
    await db.bookmarks
      .filter((b) => {
        if (!courseQueue(b.id)) return false
        const step = plan.find((p) => p.to === b.id)
        if (!step?.ids) return false
        const items = b.value.items ?? b.value.test ?? []
        const keys = new Set(items.map((q) => (step.id === 'loi-sai' ? q.id : q.wordId)))
        return keys.size !== step.ids.length || step.ids.some((id) => !keys.has(id))
      })
      .delete()
    await db.sessions.add(row)
    return row
  })
}
export function patchSession(id, changes) {
  return db.transaction('rw', db.sessions, db.bookmarks, async () => {
    const row = await db.sessions.get(id)
    if (!row || row.status === 'done') return
    const updated = { ...row, ...changes, updatedAt: Date.now() }
    if (updated.status === 'done')
      await db.bookmarks
        .filter((b) => (isPlanned(b.id) || courseQueue(b.id)) && b.sessionId === id)
        .delete()
    await db.sessions.put(updated)
    return updated
  })
}
export function addTime(id, seconds, now) {
  if (seconds <= 0 || seconds > 10) return
  return db.transaction('rw', db.sessions, async () => {
    const day = localDate(now),
      key = id || 'practice-' + day
    const row = (await db.sessions.get(key)) || {
      id: key,
      free: true,
      status: 'done',
      startedAt: now,
      seconds: 0,
      minutes: 0,
      plan: [],
    }
    if (id && row.status !== 'active') return
    const days = { ...row.days, [day]: (row.days?.[day] || 0) + seconds }
    await db.sessions.put({ ...row, seconds: row.seconds + seconds, days, updatedAt: now })
  })
}
export async function sessionSummary(id) {
  const [session, reviews, answers, attempts] = await Promise.all([
    db.sessions.get(id),
    db.reviews.where('sessionId').equals(id).toArray(),
    db.answers.where('sessionId').equals(id).toArray(),
    db.attempts.filter((a) => a.sessionId === id).toArray(),
  ])
  if (!session) return null
  const fresh = new Set(reviews.filter((r) => !r.grammar && r.first).map((r) => r.cardId))
  const old = new Set(reviews.filter((r) => !r.grammar && !r.first).map((r) => r.cardId))
  const grammar = new Set([
    ...reviews.filter((r) => r.grammar).map((r) => r.cardId),
    ...attempts.map((a) => a.lessonId).filter(Boolean),
    ...attempts
      .filter((a) => a.kind === 'rule')
      .map((a) => a.courseId)
      .filter(Boolean)
      .map((id) => unitById[id]?.lessonId)
      .filter(Boolean),
    ...(session.visited || []),
  ])
  const correct = answers.filter((a) => a.correct).length
  return {
    session,
    fresh: fresh.size,
    old: old.size,
    grammar: grammar.size,
    correct,
    total: answers.length,
    weak: [...new Set(answers.filter((a) => !a.correct).map((a) => a.topic))],
    hard: reviews.filter((r) => r.rating < 3).map((r) => r.cardId),
  }
}
