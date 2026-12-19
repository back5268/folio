import { makeQuestions, spelling, shuffle, blankSentence, normalize } from './practice.js'
import bank from '../data/unitQuestions.json' with { type: 'json' }
import { scenarios, models } from '../data/scenarios.js'
import { unitsFor } from '../data/path.js'

export const activities = {
  'goi-nho': ['Viết từ theo nghĩa', 'recall'],
  'ngu-phap-unit': ['Ngữ pháp và bài tập', 'rule'],
  'dat-cau': ['Đặt câu', 'sentence'],
  'kiem-tra': ['Kiểm tra cuối Unit', 'unit'],
  'thu-suc': ['Kiểm tra nhanh', 'placement'],
  'tong-hop': ['Kiểm tra tổng hợp', 'level'],
  'cuoi-buoi': ['Kiểm tra cuối buổi', 'exit'],
  'sua-loi': ['Sửa lỗi gần đây', 'mistakes'],
  tu: ['Luyện 5 kỹ năng', 'skills'],
}
export const exams = ['unit', 'level', 'placement', 'exit']
export const skills = {
  meaning: 'Anh → Việt',
  english: 'Việt → Anh',
  write: 'Chính tả',
  blank: 'Trong ngữ cảnh',
  production: 'Tự đặt câu',
}

export function wordEvidence(answers) {
  const latest = {}
  for (const a of answers) {
    const q = a.question
    if (q.lessonId || !q.wordId) continue
    const key =
      q.type === 'context'
        ? 'blank'
        : q.type === 'transform' && q.requiredWord
          ? 'production'
          : q.type
    if (!Object.hasOwn(skills, key)) continue
    if (key === 'write' && a.correct && a.value != null && spelling(a.value) !== spelling(q.answer))
      continue
    if (!latest[key] || latest[key].at <= a.at) latest[key] = a
  }
  return Object.keys(skills).filter((k) => latest[k]?.correct)
}

export function includesWord(value, en) {
  const escaped = normalize(en).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp('(?<![a-z])' + escaped + '(?![a-z])', 'i').test(normalize(value))
}

export function grammarItem(unit, index) {
  const [prompt, explanation, answer, ...others] = bank[unit.id][index]
  return {
    id: 'unit-' + unit.id + '-rule-' + index,
    lessonId: unit.lessonId,
    topic: unit.title,
    type: 'choice',
    instruction: 'Chọn phương án phù hợp',
    prompt,
    answer,
    options: shuffle([answer, ...others]),
    explanation,
  }
}
function wordItem(w, type, pool) {
  const [q] = makeQuestions([w], type, 1, [], pool)
  if (!q) return wordItem(w, 'write', pool)
  if (q.type === 'write' || q.type === 'blank') {
    q.hint = [q.hint || w.part, w.en[0] + '… · ' + w.en.length + ' ký tự']
      .filter(Boolean)
      .join(' · ')
    q.alternatives = []
  }
  return q
}
function production(w, unit) {
  const [target, prompt, answer] = unit
    ? scenarios[unit.id]
    : [w.en, 'Viết một câu mới theo nghĩa “' + w.meaning + '”.', w.example]
  return {
    id: 'produce-' + (unit?.id || 'word') + '-' + w.id,
    wordId: w.id,
    topic: 'Tự đặt câu',
    type: 'transform',
    instruction: 'Viết câu với “' + target + '”',
    requiredWord: target,
    prompt,
    answer,
    explanation:
      'Câu cần có “' +
      target +
      '” đúng nghĩa, đủ chủ ngữ và động từ, phù hợp tình huống.' +
      (unit ? ' Dùng mẫu ' + unit.pattern : ''),
  }
}
function order(unit) {
  const [answer, vi] = models[unit.id]
  const tokens = answer.replace(/[.?!]$/, '').split(' ')
  const rest = shuffle(tokens.slice(1))
  return {
    id: 'order-' + unit.id,
    type: 'order',
    instruction: 'Xếp câu bắt đầu bằng “' + tokens[0] + '”',
    prompt: [...rest, tokens[0]].join(' / '),
    answer,
    topic: unit.title,
    lessonId: unit.lessonId,
    hint: vi,
    explanation: 'Đối chiếu trật tự với mẫu ' + unit.pattern,
  }
}
function levelExam(level, byId, toeic) {
  if (level === 'TOEIC') {
    const five = unitsFor(level).flatMap((u) =>
      shuffle(toeic.filter((q) => q.part === 5 && q.lessonId === u.lessonId)).slice(0, 2),
    )
    const groups = Object.values(
      Object.groupBy(
        toeic.filter((q) => q.part === 6),
        (q) => q.passageId,
      ),
    )
    return [...five, ...(shuffle(groups)[0] || []).sort((a, b) => a.number - b.number)]
  }
  return shuffle(
    unitsFor(level).flatMap((u) => {
      const words = u.wordIds.map((id) => byId[id]).filter(Boolean)
      const [a, b] = shuffle(words)
      return [
        grammarItem(u, 4),
        ...(a ? [wordItem(a, 'write', words)] : []),
        ...(b ? [wordItem(b, 'blank', words)] : []),
      ]
    }),
  )
}
export function buildActivity({ kind, unit, level, byId, ids, toeic = [], mistakes = [], word }) {
  if (kind === 'level') return levelExam(level, byId, toeic)
  if (kind === 'mistakes')
    return ids.map((id) => mistakes.find((m) => m.id === id)?.question).filter(Boolean)
  if (kind === 'skills') {
    const pool = Object.values(byId)
    return ['write', 'meaning', 'english', 'blank']
      .map((t) => wordItem(word, t, pool))
      .concat(production(word))
  }
  const pool = unit.wordIds.map((id) => byId[id]).filter(Boolean)
  const words = (ids ?? unit.wordIds).map((id) => byId[id]).filter(Boolean)
  const item = (index, type) => wordItem(pool[index], type, pool)
  if (kind === 'rule') {
    const [a, b] = [grammarItem(unit, 0), grammarItem(unit, 1)]
    return [a, b, order(unit)]
  }
  if (kind === 'recall') return shuffle(words).map((w) => wordItem(w, 'write', pool))
  if (kind === 'exit')
    return shuffle(words)
      .slice(0, 5)
      .map((w, i) => wordItem(w, ['blank', 'english', 'meaning'][i % 3], pool))
  if (kind === 'placement') return [item(0, 'write'), item(2, 'blank'), grammarItem(unit, 3)]
  if (kind === 'sentence') {
    const target = byId[scenarios[unit.id][0]]
    return [item(4, 'blank'), item(1, 'english'), production(target, unit)]
  }
  if (kind === 'unit') {
    const extra =
      unit.level === 'TOEIC'
        ? shuffle(toeic.filter((q) => q.part === 5 && q.lessonId === unit.lessonId)).slice(0, 2)
        : []
    return [
      item(3, 'meaning'),
      item(4, 'english'),
      item(5, 'write'),
      item(1, 'blank'),
      grammarItem(unit, 2),
      ...extra,
    ]
  }
  return []
}
export function readyForSkills(w) {
  return !!blankSentence(w) && !!w.translation
}
