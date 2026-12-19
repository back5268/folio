import { db, uid } from '../database/db'

export const errorType = (q) =>
  q.topic || ({ write: 'Chính tả', blank: 'Từ trong câu', match: 'Ghép từ' }[q.type] ?? 'Từ vựng')
export function nextMistake(old, event) {
  const { question, value, correct, at, id } = event
  if (!old && correct) return null
  return {
    id: question.id,
    question: correct ? old.question : question,
    at: correct ? old.at : at,
    value: correct ? old.value : value,
    updatedAt: at,
    count: (old?.count || 0) + (!correct ? 1 : 0),
    resolved: correct ? old.resolved : false,
    topic: correct ? old.topic : errorType(question),
    history: [...(old?.history ?? []), { id, at, value, correct, answer: question.answer }],
  }
}
export function addAnswers(rows) {
  return db.transaction('rw', db.answers, db.mistakes, async () => {
    for (const row of rows) {
      const { question: q } = row
      if (await db.answers.get(row.id)) continue
      const event = {
        ...row,
        questionId: q.id,
        lessonId: q.lessonId,
        wordId: q.wordId,
        topic: errorType(q),
      }
      await db.answers.add(event)
      const data = nextMistake(await db.mistakes.get(q.id), event)
      if (data) await db.mistakes.put(data)
    }
  })
}
export function logAttempt(attempt) {
  return db.transaction('rw', db.attempts, db.progress, async () => {
    if (await db.attempts.get(attempt.id)) return
    await db.attempts.add(attempt)
    if (!attempt.lessonId) return
    const { lessonId: id, correct, total, at, kind } = attempt
    const item = (await db.progress.get(id)) || { id }
    const score = Math.round((correct / total) * 100)
    await db.progress.put({
      ...item,
      first: item.first ?? score,
      last: score,
      best: Math.max(item.best || 0, score),
      count: (item.count || 0) + 1,
      correct: (item.correct || 0) + correct,
      wrong: (item.wrong || 0) + total - correct,
      practiced: true,
      final: kind === 'final' ? score : item.final,
      updatedAt: at,
    })
  })
}
export const makeAnswer = (question, value, correct, sessionId, id = uid()) => ({
  id,
  question,
  value,
  correct,
  sessionId,
  at: Date.now(),
})
