import { db, stamp, uid } from '../database/db'
import { errorType, addAnswers, logAttempt, makeAnswer } from './activity'
import { toeicSchema, validatePassages } from '../services/validation'
import { shuffle, grade } from '../services/practice'
import { breakdown } from '../services/stats'
export const testPath = '/on-tap/toeic'
export function validateSet(list, catalog) {
  if (!Array.isArray(list) || !list.length) throw Error('Tệp cần có câu hỏi.')
  const ids = new Set(
    catalog.lessons.flatMap((l) => [...l.questions, ...(l.final || [])].map((q) => q.id)),
  )
  for (const [i, q] of list.entries()) {
    if (
      !toeicSchema.safeParse(q).success ||
      ids.has(q.id) ||
      !catalog.byId[q.wordId] ||
      !catalog.lessons.some((l) => l.id === q.lessonId)
    )
      throw Error('Câu ' + (i + 1) + ' có ID, lựa chọn hoặc liên kết không hợp lệ.')
    ids.add(q.id)
  }
  validatePassages(list)
  return list
}
export async function importQuestions(list, update) {
  return db.transaction('rw', db.questions, async () => {
    let count = 0
    for (const raw of list) {
      const old = await db.questions.get(raw.id)
      if (old && (old.builtin || !update)) continue
      await db.questions.put(stamp({ ...raw, builtin: false, createdAt: old?.createdAt }))
      count++
    }
    validatePassages(await db.questions.where('part').equals(6).toArray())
    return count
  })
}
export function chooseSet(pool, limit) {
  const five = shuffle(pool.filter((q) => q.part === 5))
  const groups = shuffle(
    Object.values(
      Object.groupBy(
        pool.filter((q) => q.part === 6),
        (q) => q.passageId,
      ),
    ),
  )
  const six = groups.flatMap((g) => g.sort((a, b) => a.number - b.number))
  const size = Math.min(limit, five.length + six.length)
  const n =
    six.length && five.length
      ? Math.min(five.length, Math.max(size - Math.min(4, six.length), Math.ceil(size * 0.6)))
      : Math.min(size, five.length)
  return [...five.slice(0, n), ...six.slice(0, size - Math.min(n, size))]
}
export function startTest(test, mode, minutes) {
  const started = Date.now()
  return {
    run: uid(),
    test,
    mode,
    index: 0,
    started,
    deadline: minutes ? started + minutes * 60000 : null,
    values: {},
    flags: [],
    checked: [],
  }
}
export function score(run, at = Date.now()) {
  const answers = run.test.map((q) => ({
    question: q,
    value: run.values[q.id]?.trim() || '',
    correct: grade(q, run.values[q.id]),
    topic: errorType(q),
  }))
  const seconds = Math.max(0, Math.round((Math.min(at, run.deadline || at) - run.started) / 1000))
  const total = answers.length,
    correct = answers.filter((a) => a.correct).length,
    empty = answers.filter((a) => !a.value).length
  return {
    answers,
    seconds,
    total,
    correct,
    wrong: total - correct - empty,
    empty,
    percent: Math.round((correct * 100) / total),
    groups: breakdown(answers),
  }
}
export function submitTest(run, sessionId, path = testPath, deckTitle, activity) {
  const at = Date.now()
  const result = score(run, at)
  return db.transaction(
    'rw',
    db.answers,
    db.mistakes,
    db.attempts,
    db.progress,
    db.bookmarks,
    async () => {
      const rows = result.answers.map((a) =>
        makeAnswer(a.question, a.value, a.correct, sessionId, run.run + ':' + a.question.id),
      )
      await addAnswers(rows)
      const { correct, total, seconds, empty, groups } = result
      await logAttempt({
        id: run.run,
        title:
          activity?.title ||
          (deckTitle || 'TOEIC') + ' · ' + (run.mode === 'learn' ? 'Học' : 'Kiểm tra'),
        sessionId,
        detail: correct + '/' + total + ' câu đúng · ' + empty + ' bỏ trống',
        total,
        correct,
        seconds,
        groups,
        at,
        kind: activity?.kind || (deckTitle ? 'vocabulary' : 'toeic'),
        courseId: activity?.courseId,
        flags: run.flags,
      })
      await db.bookmarks.delete(path)
      return result
    },
  )
}
export function toggleSaved(id) {
  return db.transaction('rw', db.settings, async () => {
    const row = (await db.settings.get('savedQuestions')) || { id: 'savedQuestions', value: [] }
    const ids = new Set(row.value)
    if (!ids.delete(id)) ids.add(id)
    await db.settings.put({ ...row, value: [...ids] })
  })
}
