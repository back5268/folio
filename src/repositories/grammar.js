import { db, stamp, uid, localDate } from '../database/db'
import { instructions } from '../data/curriculum'
import { roles } from '../data/grammar'
import { lessonSchema, questionSchema } from '../services/validation'
export function lessonStatus(p) {
  if (!p) return 'Chưa học'
  if (p.final !== undefined) return p.final >= 80 ? 'Đã nắm vững' : 'Cần ôn lại'
  if (p.practiced) return p.last < 60 ? 'Cần ôn lại' : 'Đã hoàn thành bài tập'
  if (p.theory) return 'Đã học lý thuyết'
  return p.step !== undefined ? 'Đang học' : 'Chưa học'
}
export function progressFor(id, change) {
  return db.transaction('rw', db.progress, async () => {
    const old = await db.progress.get(id)
    const next = { ...old, id, ...change }
    if (Number.isInteger(change.step)) {
      next.studiedOn = [...new Set([...(old?.studiedOn || []), localDate()])]
      next.visited = [...new Set([...(old?.visited || []), change.step])]
      next.theory = !!old?.theory || [0, 1, 2, 3].every((step) => next.visited.includes(step))
    }
    return db.progress.put(stamp(next))
  })
}
export function validateLesson(l) {
  const result = lessonSchema.safeParse(l)
  if (!result.success)
    throw Error('Kiểm tra nội dung bài học · ' + result.error.issues[0].path.join('.'))
  if (l.parts.some((p) => !roles[p[1]] || !p[0] || !p[2]))
    throw Error('Thành phần câu chưa đủ thông tin.')
  const questions = [...l.questions, ...(l.final || [])]
  if (new Set(questions.map((q) => q.id)).size !== questions.length)
    throw Error('Trùng ID bài tập.')
  for (const q of questions)
    if (!Object.hasOwn(instructions, q.type) || q.lessonId !== l.id)
      throw Error('Sai dạng câu hỏi hoặc liên kết bài học.')
  return { ...l, examples: l.examples || [l.example], final: l.final || [] }
}
export function prepareExercise(q, lesson) {
  const type = q.type || 'choice'
  const result = {
    ...q,
    id: q.id || uid(),
    type,
    instruction: instructions[type],
    topic: q.topic || lesson.title,
    level: q.level || lesson.level,
    lessonId: lesson.id,
    alternatives: q.alternatives || [],
  }
  if (!questionSchema.safeParse(result).success)
    throw Error('Cần câu hỏi, đáp án, giải thích và các lựa chọn hợp lệ.')
  return result
}
export function saveLessons(list, update = false) {
  return db.transaction('rw', db.lessons, db.words, db.bookmarks, db.questions, async () => {
    let count = 0
    const existing = await db.lessons.toArray()
    const owners = new Map(
      existing.flatMap((l) => [...l.questions, ...(l.final || [])].map((q) => [q.id, l.id])),
    )
    for (const raw of list) {
      const l = validateLesson(raw)
      const old = existing.find((row) => row.id === l.id)
      if (old && (!update || old.builtin)) continue
      if (await db.words.get(l.id)) throw Error('ID bài học đang dùng cho một từ.')
      for (const q of [...l.questions, ...(l.final || [])]) {
        if ((owners.has(q.id) && owners.get(q.id) !== l.id) || (await db.questions.get(q.id)))
          throw Error('ID câu hỏi đã dùng ở bài khác.')
        owners.set(q.id, l.id)
        if (q.wordId && !(await db.words.get(q.wordId)))
          throw Error('Không tìm thấy từ ' + q.wordId)
      }
      for (const p of l.parts)
        if (p[3] && !(await db.words.get(p[3]))) throw Error('Liên kết từ không hợp lệ.')
      await db.lessons.put(stamp({ ...l, builtin: false, createdAt: old?.createdAt }))
      await db.bookmarks
        .where('id')
        .startsWith('/ngu-phap/' + l.id + '/')
        .delete()
      count++
    }
    return count
  })
}
export function lessonImport(data, catalog) {
  if (data.exercises) {
    const source = catalog.lessons.find((l) => l.id === data.lessonId)
    const l = source?.builtin
      ? catalog.lessons.find((l) => !l.builtin && l.id === source.id + '-personal') || source
      : source
    if (!l) throw Error('Chưa có bài học đích.')
    const copy = l.builtin
      ? { ...l, id: l.id + '-personal', title: l.title + ' · Cá nhân', builtin: false }
      : l
    const questions = l.questions.map((q) =>
      l.builtin ? { ...q, id: copy.id + '-' + q.id, lessonId: copy.id } : q,
    )
    const final = l.final?.map((q) =>
      l.builtin ? { ...q, id: copy.id + '-' + q.id, lessonId: copy.id } : q,
    )
    for (const raw of data.exercises) {
      const q = prepareExercise(raw, copy)
      const i = questions.findIndex((item) => item.id === q.id)
      if (i === -1) questions.push(q)
      else questions[i] = q
    }
    return [validateLesson({ ...copy, questions, final })]
  }
  const list = data.lessons || [data]
  if (!Array.isArray(list) || !list.length || new Set(list.map((l) => l.id)).size !== list.length)
    throw Error('Thiếu bài hoặc ID bài học trùng.')
  return list.map(validateLesson)
}
