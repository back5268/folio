import { describe, test, expect } from 'vitest'
import { decks, allWords, wordById } from '../data/vocabulary'
import { lessons, roles } from '../data/grammar'
import { schedule } from '../data/durations'
import { normalize, shuffle, makeQuestions } from './practice'

describe('Nội dung khởi đầu', () => {
  test('đủ mười bộ, mỗi từ có ID riêng và đủ nội dung để hiển thị hai mặt thẻ', () => {
    expect(decks.length).toBeGreaterThanOrEqual(10)
    for (const deck of decks) expect(deck.words.length).toBeGreaterThanOrEqual(20)
    expect(Object.keys(wordById)).toHaveLength(allWords.length)
    for (const w of allWords) {
      expect(w.example).toContain(w.en)
      for (const field of [w.meaning, w.part, w.ipa.us, w.ipa.uk, w.translation, w.collocation])
        expect(field.trim()).toBeTruthy()
    }
  })
  test('các bài học có thể phân tích câu, luyện tập và tra từ theo ID', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(20)
    for (const lesson of lessons) {
      expect(lesson.questions.length).toBeGreaterThanOrEqual(5)
      for (const [, role, why, id] of lesson.parts) {
        expect(roles[role]).toBeDefined()
        expect(why).toBeTruthy()
        if (id) expect(wordById[id]).toBeDefined()
      }
      for (const q of lesson.questions) {
        expect(q.answer).toBeTruthy()
        expect(q.explanation).toBeTruthy()
        if (q.options) expect(q.options.filter((a) => a === q.answer)).toHaveLength(1)
        if (q.wordId) expect(wordById[q.wordId]).toBeDefined()
      }
    }
    const questions = lessons.flatMap((l) => l.questions)
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
  })
  test('thời lượng các phần khớp tổng thời gian được chọn', () => {
    for (const [total, minutes] of Object.entries(schedule)) {
      expect(minutes.reduce((a, b) => a + b)).toEqual(+total)
    }
  })
})
describe('Luyện tập', () => {
  test('không chấm sai do hoa thường và khoảng trắng, vẫn bắt lỗi chính tả', () => {
    expect(normalize('  ArrIVE  ')).toEqual('arrive')
    expect(normalize('aprove')).not.toEqual('approve')
    expect(normalize('The   train')).toEqual('the train')
  })
  test('trộn không thay đổi dữ liệu gốc hay làm mất từ', () => {
    const original = Object.freeze(['a', 'b', 'c'])
    expect(shuffle(original).sort()).toEqual(original)
  })
  test('ưu tiên từ sai và tôn trọng số câu cần lấy', () => {
    const target = allWords.at(-1)
    const questions = makeQuestions(allWords, 'hoc', 3, [target.id])
    expect(questions).toHaveLength(3)
    expect(questions[0].wordId).toBe(target.id)
  })
  test.each(['meaning', 'english', 'trac-nghiem', 'mix', 'true'])(
    'chỉ có một lựa chọn chính xác trong %s kể cả khi bộ chỉ có một từ',
    (kind) => {
      for (const words of [allWords, [allWords[0]]]) {
        for (const q of makeQuestions(words, kind)) {
          if (q.options) expect(q.options.filter((a) => a === q.answer)).toHaveLength(1)
        }
      }
    },
  )
  test('mỗi câu điền từ đều khôi phục được đúng ví dụ khi điền đáp án', () => {
    for (const q of makeQuestions(allWords, 'dien-tu')) {
      expect(q.prompt.replace('___', q.answer)).toEqual(wordById[q.wordId].example)
    }
  })
  test('cùng dạng câu dùng chung ID khi ôn lại từ chế độ kiểm tra', () => {
    for (const [a, b] of [
      ['viet', 'write'],
      ['dien-tu', 'blank'],
    ]) {
      const words = [allWords[0]]
      expect(makeQuestions(words, a)[0].id).toEqual(makeQuestions(words, b)[0].id)
    }
  })
})
