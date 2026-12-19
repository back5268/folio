import { expect, test } from 'vitest'
import { courseProgress, itinerary } from './path'
import { levels, units, unitsFor } from '../data/path'
import { wordById, allWords } from '../data/vocabulary'
import { lessons } from '../data/grammar'
import { scenarios } from '../data/scenarios'
import { grade } from './practice'
import { dailyPlan } from './plan'
import { buildActivity, includesWord, wordEvidence, grammarItem } from './courseActivities'
import { questionSchema } from './validation'
import toeic from '../data/toeic.json'

test('không bỏ qua bậc trung gian và tách đích TOEIC', () => {
  expect(itinerary({ start: 'A2', target: 'B2' })).toEqual(['A2', 'B1', 'B2'])
  expect(itinerary({ target: 'TOEIC' })).toEqual(['TOEIC'])
  expect(itinerary({ start: 'C1', target: 'A2' })).toEqual(['A2'])
})
test('thứ tự Unit, tiên quyết và kiểm tra tổng hợp', () => {
  expect(new Set(units.map((u) => u.id)).size).toBe(units.length)
  for (const l of levels) {
    const route = { start: l.id, target: l.id }
    const history = []
    for (const u of unitsFor(l.id)) {
      expect(courseProgress(history, route).current.unit.id).toBe(u.id)
      expect(u.requires).toBe(history.at(-1)?.courseId)
      expect(new Set(u.wordIds).size).toBe(u.wordIds.length)
      history.push({ courseId: u.id, kind: 'placement', correct: 3, total: 3 })
    }
    expect(courseProgress(history, route).done).toBe(false)
    history.push({ courseId: l.id, kind: 'level', correct: 4, total: 5 })
    expect(courseProgress(history, route).done).toBe(true)
  }
})
test('nhận diện, làm lại một phần và bấm xong không đủ để qua Unit', () => {
  const u = units[0],
    a = { courseId: u.id, correct: 4, total: 5, produced: true }
  const history = ['unit', 'sentence', 'rule', 'placement'].map((kind) => ({ ...a, kind }))
  history.push({ ...a, kind: 'recall', subset: true, recalled: u.wordIds })
  expect(courseProgress(history, {}).current.unit).toEqual(u)
  history.push({ ...a, kind: 'recall', recalled: u.wordIds })
  expect(courseProgress(history, {}).current.unit).toEqual(units[1])
})

const data = {
  words: allWords,
  lessons,
  progress: [],
  reviews: [],
  cards: [],
  mistakes: [],
  attempts: [],
}
const preferences = {
  start: 'A1',
  target: 'A2',
  minutes: 30,
  reviewLimit: 40,
  newLimit: 30,
  oldRatio: 60,
}
test('mỗi Unit và bài tổng hợp đều sinh được đề có liên kết, hướng dẫn và đáp án', () => {
  for (const unit of units) {
    const [w, , answer] = scenarios[unit.id]
    expect(unit.wordIds).toContain(w)
    expect(includesWord(answer, w)).toBe(true)
    expect(lessons.some((l) => l.id === unit.lessonId)).toBe(true)
    const checked = []
    for (const kind of ['recall', 'sentence', 'rule', 'unit', 'placement', 'exit']) {
      const items = buildActivity({ unit, kind, byId: wordById, toeic })
      expect(items.length).toBeGreaterThanOrEqual(3)
      expect(new Set(items.map((q) => q.id)).size).toEqual(items.length)
      for (const q of items) {
        expect(questionSchema.safeParse(q).success, JSON.stringify(q)).toBe(true)
        expect(grade(q, q.answer)).toBe(true)
        expect(grade(q, '')).toBe(false)
      }
    }
    for (let i = 0; i < 5; i++) {
      const q = grammarItem(unit, i)
      expect(checked).not.toContain(q.id)
      checked.push(q.id)
      expect(questionSchema.safeParse(q).success).toBe(true)
    }
  }
  for (const { id: level } of levels) {
    const exam = buildActivity({ level, kind: 'level', byId: wordById, toeic })
    expect(exam).toHaveLength(level === 'TOEIC' ? 10 : unitsFor(level).length * 3)
    expect(new Set(exam.map((q) => q.id)).size).toBe(exam.length)
    expect(exam.every((q) => questionSchema.safeParse(q).success)).toBe(true)
  }
})
test('điều chỉnh mục tiêu, sức chứa, điểm thấp, viết đúng và lỗi lặp', () => {
  const first = dailyPlan(data, preferences)
  expect(first.fresh.map((w) => w.id)).toEqual(units[0].wordIds)
  expect(first.plan.map((p) => p.id)).toEqual([
    'tu-moi',
    'goi-nho',
    'ngu-phap-unit',
    'dat-cau',
    'kiem-tra',
  ])
  const short = dailyPlan(data, { ...preferences, minutes: 10, start: 'A2' })
  expect(short.fresh[0].id).toBe('wait')
  expect(short.fresh.length).toBe(5)
  expect(short.plan.at(-1).id).toBe('cuoi-buoi')
  expect(dailyPlan(data, { ...preferences, target: 'TOEIC' }).fresh[0].id).toBe('approve')
  const poor = dailyPlan(
    {
      ...data,
      attempts: [{ total: 5, correct: 1 }],
      spelled: new Set(['name']),
      mistakes: [{ id: 'a', count: 3, question: { wordId: 'teacher', type: 'write' } }],
    },
    preferences,
  )
  expect(poor.fresh[0].id).toBe('teacher')
  expect(poor.fresh.some((w) => w.id === 'name')).toBe(false)
  expect(poor.fresh.length).toBe(5)
  expect(poor.plan[0].id).toBe('loi-sai')
  for (const minutes of [10, 20, 30, 45, 60]) {
    const plan = dailyPlan(data, { ...preferences, minutes, newLimit: 0 })
    expect(plan.fresh).toHaveLength(0)
    expect(plan.plan.reduce((s, p) => s + p.minutes, 0)).toBe(minutes)
  }
})
test('phân biệt nhận diện, chính tả, ngữ cảnh và tự đặt câu', () => {
  const events = buildActivity({ kind: 'skills', word: wordById.student, byId: wordById }).map(
    (question, at) => ({ question, at, correct: true }),
  )
  expect(wordEvidence([events[1]])).toEqual(['meaning'])
  expect(wordEvidence(events)).toHaveLength(5)
  expect(wordEvidence([...events, { ...events[0], at: 8, correct: false }])).toHaveLength(4)
  expect(includesWord('a student', 'student')).toBe(true)
  expect(includesWord('a student', 'den')).toBe(false)
})

test('chính tả phân biệt từ, dạng viết tắt và dấu câu, không gán bằng chứng cho từ khác', () => {
  const question = { type: 'write', answer: "can't", wordId: 'cant', alternatives: ['cannot'] }
  expect(grade(question, 'CAN’T')).toBe(true)
  expect(grade(question, 'can not')).toBe(false)
  expect(grade(question, 'can’t.')).toBe(false)
  expect(grade({ type: 'verb', answer: "can't" }, 'can not')).toBe(true)
  expect(wordEvidence([{ question, correct: true, value: 'cannot' }])).toEqual([])
})
test('học viên đã hoàn thành A1 chuyển sang A2 khi mục tiêu cho phép', () => {
  const attempts = [
    ...unitsFor('A1').map((u) => ({ kind: 'placement', courseId: u.id, correct: 3, total: 3 })),
    { kind: 'level', courseId: 'A1', correct: 20, total: 24 },
  ]
  expect(dailyPlan({ ...data, attempts }, preferences).course.level).toBe('A2')
  expect(dailyPlan({ ...data, attempts }, { ...preferences, target: 'A1' }).plan[0].id).toBe(
    'thu-vien',
  )
})
test('bảo toàn phần ngữ pháp đã đạt khi người học làm lại bài thư viện với điểm thấp hơn', () => {
  const { lessonId } = units[0]
  const history = [
    { kind: 'final', lessonId, correct: 2, total: 2 },
    { kind: 'final', lessonId, correct: 1, total: 2 },
  ]
  expect(courseProgress(history, {}, [{ id: lessonId, final: 50 }]).current.grammar).toBe(true)
  expect(courseProgress(history.slice(1), {}, [{ id: lessonId, final: 50 }]).current.grammar).toBe(
    false,
  )
})
