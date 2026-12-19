import { cefr, unitsFor, levelIds } from '../data/path.js'

export function itinerary({ start = 'A1', target = 'A1' }) {
  if (target === 'TOEIC') return [target]
  const end = Math.max(0, cefr.indexOf(target))
  return cefr.slice(Math.max(0, Math.min(end, cefr.indexOf(start))), end + 1)
}

export const passed = (a, min = 80) => !!a?.total && 100 * a.correct >= min * a.total
export function courseProgress(attempts, preferences, progress = []) {
  const byTarget = Object.groupBy(
    attempts.filter((a) => a.courseId && !a.subset),
    (a) => a.courseId,
  )
  // A later practice score can suggest more review without revoking a completed Unit.
  const passedLessons = new Set(progress.filter((p) => p.final >= 80).map((p) => p.id))
  for (const a of attempts)
    if (a.lessonId && a.kind === 'final' && !a.subset && passed(a)) passedLessons.add(a.lessonId)
  const levels = {}
  for (const level of levelIds) {
    const items = unitsFor(level).map((unit) => {
      const results = byTarget[unit.id] || []
      const completed = (kind, min) => results.some((a) => a.kind === kind && passed(a, min))
      const checked = new Set(
        results.filter((a) => a.kind === 'recall').flatMap((a) => a.recalled ?? []),
      )
      const recall = unit.wordIds.every((id) => checked.has(id))
      const grammar = completed('rule', 60) || passedLessons.has(unit.lessonId)
      const sentences = results.some(
        (a) => a.kind === 'sentence' && passed(a, 60) && a.produced === true,
      )
      const review = completed('unit')
      const skipped = completed('placement', 100)
      const done = skipped || (recall && grammar && sentences && review)
      return { unit, checked, recall, grammar, sentences, review, skipped, done, results }
    })
    const current = items.find((item) => !item.done)
    const exams = (byTarget[level] || []).filter((a) => a.kind === 'level')
    const best = exams.length
      ? Math.max(...exams.map((a) => Math.round((a.correct * 100) / a.total)))
      : null
    levels[level] = {
      items,
      current,
      best,
      count: items.filter((i) => i.done).length,
      done: !current && exams.some((a) => passed(a)),
    }
  }
  const route = itinerary(preferences)
  const level = route.find((id) => !levels[id].done) ?? route.at(-1)
  return { levels, level, route, ...levels[level] }
}
