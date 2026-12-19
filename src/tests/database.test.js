import 'fake-indexeddb/auto'
import { beforeEach, expect, test } from 'vitest'
import { db, createDatabase } from '../database/db'
import {
  seed,
  readCatalog,
  saveDeck,
  saveWord,
  bulkWords,
  recover,
  trashDeck,
} from '../repositories/catalog'
import { planWords, commitWords, backup, restore, inspectBackup } from '../repositories/exchange'
import { parseBack, parseTable, mappedRows, formatTable } from '../services/parser'
import { makeQuestions, grade, matchable, fold } from '../services/practice'
beforeEach(async () => {
  await db.delete()
  await db.open()
  await seed()
})
test('v1 → v2 giữ nguyên bản ghi', async () => {
  const old = createDatabase('test-migration')
  old.close()
  const legacy = new old.constructor('test-migration')
  legacy.version(1).stores({ words: 'id,deckId,en,*tags,createdAt' })
  await legacy.words.add({ id: 'x', createdAt: 5 })
  legacy.close()
  await old.open()
  expect(await old.words.get('x')).toMatchObject({ updatedAt: 5, tags: [] })
  await old.delete()
})
test('tạo, tải lại, sửa, chuyển, sao chép và khôi phục', async () => {
  const original = await db.words.count()
  const deckId = await saveDeck({ title: 'Mới' })
  const id = await saveWord({ deckId, en: 'red', meaning: 'đỏ' })
  db.close()
  await db.open()
  await seed()
  expect(await db.words.count()).toBe(original + 1)
  await saveWord({ deckId, id, en: 'red', meaning: 'màu đỏ' })
  await bulkWords([id], 'copy', 'office')
  await bulkWords([id], 'move', 'people')
  expect((await db.words.get(id)).deckId).toEqual('people')
  await bulkWords([id], 'delete')
  expect((await readCatalog()).byId[id]).toBeUndefined()
  await recover(id)
  await trashDeck('people')
  await recover('people', true)
  expect((await readCatalog()).byId[id].meaning).toBe('màu đỏ')
})
test('Anki · giữ Back, nhãn và bộ', () => {
  const raw =
    '#separator:Tab\n#html:true\n#notetype:Basic\n#tags column:3\n#deck column:4\n#columns:Front\tBack\tTags\tDeck\nrun\t/rʌn/<br>verb<br>chạy<br>Example: We run.<br>Dịch: Chúng tôi chạy.<br>Collocation: run fast\tone two\tĐộng từ'
  const table = parseTable(raw)
  expect(mappedRows(table, table.mapping)[0].word).toMatchObject({
    en: 'run',
    meaning: 'chạy',
    part: 'verb',
    ipa: { us: '/rʌn/' },
    example: 'We run.',
    translation: 'Chúng tôi chạy.',
    collocation: 'run fast',
    deck: 'Động từ',
    tags: ['one', 'two'],
  })
  expect(parseBack('<b>x</b>').notes).toEqual('<b>x</b>')
})
test('CSV · lỗi từng dòng, nhập lặp, giữ tiến độ, xuất lại', async () => {
  const t = parseTable(
    'word,meaning,topic\ncat,"mèo, con mèo",Animals\ndog,chó,Animals\ncat,mèo,Animals\n,abc,Animals',
  )
  const rows = mappedRows(t, t.mapping)
  const plan = planWords(rows, await readCatalog())
  expect(plan.planned.filter((r) => r.error)).toHaveLength(2)
  expect(await commitWords(plan, false)).toBe(2)
  const id = plan.planned[0].item.id
  await bulkWords([id], 'star')
  const next = planWords(rows, await readCatalog())
  await expect(commitWords(next, false)).rejects.toThrow()
  await commitWords(next, true)
  const c = await readCatalog()
  expect(c.byId[id].favorite).toBe(true)
  const tab = parseTable(formatTable([c.byId[id]], c.deckById, ','))
  expect(mappedRows(tab, tab.mapping)[0].word.meaning).toBe('mèo, con mèo')
  expect(fold('Động từ')).toBe('dong tu')
})
test('khôi phục hợp nhất, thay thế và từ chối dữ liệu hỏng', async () => {
  const current = await backup()
  expect(inspectBackup(current).words.length).toBeGreaterThan(0)
  const added = await saveDeck({ title: 'Other' })
  expect(await restore(current)).toBe(0)
  expect(await db.decks.get(added)).toBeTruthy()
  await expect(restore({ ...current, version: 0 }, true)).rejects.toThrow()
  const broken = structuredClone(current)
  broken.tables.words[0].deckId = 'missing'
  await expect(restore(broken, true)).rejects.toThrow()
  expect(await db.decks.get(added)).toBeTruthy()
  await restore(current, true)
  expect(await db.decks.get(added)).toBeUndefined()
})
test('không ghép nghĩa trùng hay tạo chỗ trống thiếu ngữ cảnh', () => {
  const words = [
    { en: 'cat', meaning: 'mèo' },
    { en: 'kitten', meaning: 'mèo' },
  ]
  expect(matchable(words)).toHaveLength(1)
  expect(makeQuestions(words, 'dien-tu')).toHaveLength(0)
  expect(makeQuestions(words, 'meaning').every((q) => !q.options)).toBe(true)
  expect(
    grade({ answer: 'She does not work', alternatives: ['She is off'] }, "She doesn't work."),
  ).toBe(true)
})
import { saveLessons, lessonImport, progressFor, lessonStatus } from '../repositories/grammar'
import { addAnswers, makeAnswer, logAttempt } from '../repositories/activity'
import custom from '../../templates/grammar-template.json'
import exercises from '../../templates/exercises-template.json'
test('bài cá nhân, bài bổ sung giữ bản gốc, kết quả và lịch sử luyện lại', async () => {
  const c = await readCatalog()
  expect(await saveLessons(lessonImport(custom, c))).toBe(1)
  expect(await saveLessons(lessonImport(exercises, c))).toBe(1)
  const l = await db.lessons.get('present-simple-personal')
  expect(l.questions.length).toBe(6)
  const q = l.questions.at(-1)
  const wrong = makeAnswer(q, 'have', false)
  await addAnswers([wrong, wrong, makeAnswer(q, q.answer, true)])
  const m = await db.mistakes.get(q.id)
  expect(m.count).toBe(1)
  expect(m.history).toHaveLength(2)
  expect(m.resolved).toBe(false)
  await progressFor(l.id, { step: 3, theory: true, notes: 'Nhớ chia động từ.' })
  for (const [i, correct] of [3, 5, 4].entries())
    await logAttempt({
      id: 'attempt' + i,
      lessonId: l.id,
      title: l.title,
      at: Date.now(),
      kind: 'final',
      detail: 'Bài kiểm tra',
      correct,
      total: 5,
    })
  const p = await db.progress.get(l.id)
  expect(p).toMatchObject({ first: 60, last: 80, best: 100, count: 3, notes: 'Nhớ chia động từ.' })
  expect(lessonStatus(p)).toBe('Đã nắm vững')
  inspectBackup(JSON.parse(JSON.stringify(await backup())))
})
import { scheduleCard, preview } from '../services/scheduler'
import { rate } from '../repositories/reviews'
import { dailyPlan, dueQueue } from '../services/plan'
import {
  activeSession,
  startSession,
  addTime,
  patchSession,
  sessionSummary,
} from '../repositories/sessions'
import { analytics } from '../services/stats'
test('FSRS · 4 mức xem trước khớp kết quả ghi · không ghi 2 lần', async () => {
  const id = 'approve',
    at = Date.now()
  const options = await preview(null, id, at)
  expect(options).toHaveLength(4)
  for (const option of options) {
    const { card } = await scheduleCard(null, id, option.grade, at)
    expect(card.due).toBe(option.due)
    expect(card.due).toBeGreaterThan(at)
  }
  const props = { id, at, run: 'test', rating: 1 }
  await Promise.all([rate(props), rate(props)])
  expect(await db.reviews.count()).toBe(1)
  const first = await db.cards.get(id)
  expect(first.state).toBe(1)
  expect(await rate({ ...props, run: 'practice' })).toBe(false)
  expect(await rate({ ...props, at: first.due, run: 'extra', extra: true })).toBe(false)
  expect(await rate({ ...props, at: first.due, run: 'next', rating: 4 })).toBe(true)
  const card = await db.cards.get(id)
  expect(card.reps).toBe(2)
  expect(card.stabilityFast).toBeGreaterThan(0)
  expect(await db.reviews.count()).toBe(2)
  inspectBackup(JSON.parse(JSON.stringify(await backup())))
})
test('ưu tiên thẻ học lại, quá hạn và giới hạn ngày', async () => {
  const now = Date.now()
  const cards = [
    { id: 'proposal', state: 2, due: now },
    { id: 'approve', state: 2, due: now - 86400000 },
    { id: 'meeting', state: 3, due: now - 1 },
  ]
  expect(dueQueue(cards, now).map((c) => c.id)).toEqual(['meeting', 'approve', 'proposal'])
  const catalog = await readCatalog()
  const input = {
    ...catalog,
    cards,
    progress: [],
    attempts: [],
    mistakes: [],
    reviews: [{ first: true, at: now }],
  }
  const prefs = { newLimit: 4, reviewLimit: 1, minutes: 30, oldRatio: 60 }
  const data = dailyPlan(input, prefs, now)
  expect(data.old).toHaveLength(1)
  expect(data.fresh).toHaveLength(3)
  expect(data.plan.reduce((s, p) => s + p.minutes, 0)).toBe(30)
  expect(dailyPlan(input, prefs, now + 86400000).fresh).toHaveLength(4)
})
test('tạm dừng, khôi phục, bảo toàn thời gian và tổng kết', async () => {
  const row = await startSession(
    [{ id: 'tu-moi', title: 'Học', minutes: 10, info: '1 từ', to: '/tu-vung/tu-moi/the' }],
    10,
  )
  await addTime(row.id, 3, Date.now())
  await addTime(row.id, 1000, Date.now())
  await patchSession(row.id, { status: 'paused' })
  db.close()
  await db.open()
  expect((await activeSession()).seconds).toBe(3)
  await patchSession(row.id, { status: 'active' })
  await rate({ run: 'session', rating: 3, id: 'manager', sessionId: row.id })
  await patchSession(row.id, { status: 'done' })
  expect((await sessionSummary(row.id)).fresh).toBe(1)
  const tables = inspectBackup(JSON.parse(JSON.stringify(await backup())))
  expect(analytics(tables).today.seconds).toBe(3)
})
import { readFileSync } from 'node:fs'
import {
  chooseSet,
  score,
  startTest,
  submitTest,
  validateSet,
  importQuestions,
} from '../repositories/toeic'
import { jsonWords, importReviews } from '../repositories/exchange'
import { dayReport } from '../services/stats'
import { lessonSchema, questionSchema } from '../services/validation'
import { localDate } from '../database/db'
const template = (name) => readFileSync('templates/' + name, 'utf8')
test.each(['csv', 'tsv', 'json'])('tệp mẫu từ %s có thể nhập và xuất', async (ext) => {
  const raw = template('vocabulary-template.' + ext)
  const t = ext === 'json' ? null : parseTable(raw)
  const rows = t ? mappedRows(t, t.mapping) : jsonWords(JSON.parse(raw))
  const plan = planWords(rows, await readCatalog())
  expect(await commitWords(plan, false)).toBe(1)
  const c = await readCatalog()
  expect(c.byId[plan.planned[0].item.id].en).toEqual(rows[0].word.en)
})
test.each([5, 6])('mẫu Part %i và giao dịch nộp bài chỉ ghi một lần', async (part) => {
  const list = JSON.parse(template('toeic-part' + part + '-template.json')).questions
  validateSet(list, await readCatalog())
  expect(await importQuestions(list)).toBe(list.length)
  expect(await importQuestions(list)).toBe(0)
  const run = startTest(
    chooseSet(await db.questions.where('part').equals(part).toArray(), 4),
    'test',
    1,
  )
  run.values[run.test[0].id] = run.test[0].answer
  run.values[run.test[1].id] = 'wrong'
  const summary = score(run, run.started + 90000)
  expect(summary).toMatchObject({ empty: 2, correct: 1, wrong: 1, seconds: 60, percent: 25 })
  await submitTest(run)
  await submitTest(run)
  expect(await db.mistakes.count()).toBe(3)
  expect(await db.answers.count()).toBe(4)
  expect(await db.attempts.count()).toBe(1)
  expect(await db.cards.count()).toBe(0)
  const tables = inspectBackup(JSON.parse(JSON.stringify(await backup())))
  expect(dayReport(tables, localDate()).attempts).toHaveLength(1)
})
test('mini test có nguyên một đoạn Part 6, không trùng', async () => {
  const list = chooseSet(await db.questions.toArray(), 10),
    part6 = list.filter((q) => q.part === 6)
  expect(part6.map((q) => q.number)).toEqual([1, 2, 3, 4])
  expect(new Set(part6.map((q) => q.passageId)).size).toBe(1)
  expect(new Set(list.map((q) => q.id)).size).toBe(10)
})
test('từ chối liên kết sai và tệp thiếu lựa chọn, không thực thi HTML', async () => {
  const catalog = await readCatalog()
  const q = await db.questions.toCollection().first()
  expect(questionSchema.safeParse({ ...q, options: ['a', 'a', 'b', 'c'] }).success).toBe(false)
  expect(() => validateSet([{ ...q, wordId: 'unknown' }], catalog)).toThrow()
  expect(lessonSchema.safeParse({ ...catalog.lessons[0], questions: [] }).success).toBe(false)
  const t = parseTable('Front\tBack\n<b>desk</b>\t<script>alert(1)</script><br>bàn')
  const [row] = mappedRows(t, t.mapping)
  expect(row.word.en).toBe('desk')
  expect(row.word.notes).toContain('<script>')
  expect(row.word.meaning).not.toContain('<script>')
})
test('giao dịch khôi phục lỗi giữa chừng tự hoàn tác', async () => {
  const original = await backup()
  const id = await saveDeck({ title: 'Dữ liệu phải giữ' })
  const reject = () => {
    throw Error('Mô phỏng hết dung lượng')
  }
  db.words.hook('creating', reject)
  try {
    await expect(restore(original, true)).rejects.toThrow('Mô phỏng')
  } finally {
    db.words.hook('creating').unsubscribe(reject)
  }
  expect((await db.decks.get(id)).title).toBe('Dữ liệu phải giữ')
  expect(await db.words.count()).toBe(original.tables.words.length)
})
test('bảo toàn dấu sao và tiến độ khi nâng cấp bộ khởi đầu', async () => {
  await bulkWords(['approve'], 'star')
  await rate({ id: 'approve', run: 'old', rating: 3 })
  const before = await db.cards.get('approve')
  await db.meta.put({ id: 'starter', version: 2 })
  await db.questions.delete('p5-forms-1')
  await seed()
  expect((await db.words.get('approve')).favorite).toBe(true)
  expect(await db.cards.get('approve')).toEqual(before)
  expect(await db.questions.count()).toBe(140)
})
test('nhập lịch FSRS mới, không ghi đè khi nhập lại', async () => {
  await rate({ id: 'present-simple', run: 'study', rating: 3, grammar: true })
  const { tables } = await backup()
  await db.reviews.clear()
  await db.cards.clear()
  expect(await importReviews(tables)).toBe(1)
  expect(await importReviews(tables)).toBe(0)
  expect(await db.cards.count()).toBe(1)
  expect(() =>
    inspectBackup({ format: 'folio-backup', version: 2, tables: { ...tables, reviews: [] } }),
  ).toThrow()
})
test('thư viện lớn có thể nhập và phát hiện trùng trong một lần', async () => {
  const before = await db.words.count()
  const rows = Array.from({ length: 3000 }, (_, i) => ({
    line: i + 1,
    word: { en: 'phrase ' + i, meaning: 'nghĩa ' + i, deck: 'Số đếm' },
  }))
  expect(await commitWords(planWords(rows, await readCatalog()))).toBe(3000)
  const c = await readCatalog()
  expect(c.words).toHaveLength(before + 3000)
  expect(planWords(rows, c).planned.every((row) => row.old)).toBe(true)
  expect(makeQuestions(c.words, 'trac-nghiem', 40)).toHaveLength(40)
}, 15000)
test('lý thuyết cần đủ bốn bước riêng biệt, ôn lại giữ điểm và ghi chú', async () => {
  const id = 'word-forms'
  for (const step of [4, 3, 3, 0, 1]) await progressFor(id, { step })
  expect(lessonStatus(await db.progress.get(id))).toBe('Đang học')
  await progressFor(id, { step: 2 })
  await progressFor(id, { notes: 'Xem lại ví dụ.' })
  const record = await db.progress.get(id)
  expect(record.visited).toEqual([4, 3, 0, 1, 2])
  expect(lessonStatus(record)).toBe('Đã học lý thuyết')
})
test('nhập bổ sung bài cá nhân hai lần, giữ các câu do người dùng thêm', async () => {
  const first = lessonImport(exercises, await readCatalog())
  await saveLessons(first)
  const more = structuredClone(exercises)
  more.exercises[0].id = 'more'
  const next = lessonImport(more, await readCatalog())
  await saveLessons(next, true)
  expect((await db.lessons.get('present-simple-personal')).questions).toHaveLength(7)
  const invalid = {
    ...next[0],
    id: 'approve',
    questions: next[0].questions.map((q) => ({ ...q, lessonId: 'approve' })),
    final: [],
  }
  await expect(saveLessons([invalid])).rejects.toThrow('ID bài học')
})
test('bảo toàn IPA khi cập nhật một cột, từ chối lặp bản sao trong bộ đích', async () => {
  const table = parseTable('word\tmeaning\tipa\tipaUK\napprove\tphê duyệt\t/əˈpruːv/\t\n')
  const rows = mappedRows(table, table.mapping)
  expect(rows[0].error).toBe('')
  const c = await readCatalog()
  const plan = planWords(rows, c, c.decks[0].title)
  await commitWords(plan, true)
  expect((await db.words.get('approve')).ipa.uk).toBe(c.byId.approve.ipa.uk)
  await bulkWords(['approve'], 'copy', 'travel')
  await expect(bulkWords(['approve', 'proposal'], 'move', 'travel')).rejects.toThrow('cùng nghĩa')
  expect((await db.words.get('proposal')).deckId).toBe('office')
})
test('cùng từ với hai nghĩa không tạo hai phương án đúng', () => {
  const bank = [
    { id: 'a', en: 'bank', meaning: 'ngân hàng' },
    { id: 'b', en: 'bank', meaning: 'bờ sông' },
    { id: 'c', en: 'shore', meaning: 'bờ sông' },
    { id: 'd', en: 'desk', meaning: 'bàn' },
  ]
  const [q] = makeQuestions([bank[0]], 'meaning', 1, [], bank)
  expect(q.options.sort()).toEqual(['bàn', 'ngân hàng'])
  expect(grade({ ...q, alternatives: ['bàn'] }, 'bàn')).toBe(false)
})
test('câu TOEIC có kiến thức liên quan không tự ghi là đã học từ và bài', async () => {
  const q = await db.questions.toCollection().first()
  await addAnswers([makeAnswer(q, '', false)])
  const report = dayReport((await backup()).tables, localDate())
  expect(report.answers).toHaveLength(1)
  expect(report.learned).toHaveLength(0)
  expect(report.lessons).toHaveLength(0)
})
test('kết thúc buổi chỉ dọn hàng đợi của buổi, giữ thẻ tự học', async () => {
  const row = await startSession(
    [{ id: 'tu-moi', title: 'Học', minutes: 10, info: '1 từ', to: '/tu-vung/tu-moi/the' }],
    10,
  )
  const value = { run: 'abc', ratings: {}, at: null, order: null, starOnly: false }
  for (const deck of ['tu-moi', 'office'])
    await db.bookmarks.put({
      id: '/tu-vung/' + deck + '/the',
      sessionId: row.id,
      value,
      updatedAt: Date.now(),
    })
  await patchSession(row.id, { status: 'done' })
  const saved = await backup()
  expect(saved.tables.bookmarks.map((b) => b.id)).toEqual(['/tu-vung/office/the'])
  inspectBackup(saved)
  saved.tables.bookmarks[0].value.ratings = { x: 7 }
  expect(() => inspectBackup(saved)).toThrow('bookmarks')
})

test('đọc lý thuyết ngoài buổi học chỉ tính cho đúng ngày đã xem', async () => {
  const id = 'present-simple'
  await progressFor(id, { step: 0 })
  const data = (await backup()).tables
  expect(dayReport(data, localDate()).lessons.map((l) => l.id)).toEqual([id])
  expect(dayReport(data, localDate(Date.now() - 86400000)).lessons).toEqual([])
})
test('nhập lại từ nhiều nghĩa chỉ cập nhật thẻ đúng nghĩa', async () => {
  const deckId = await saveDeck({ title: 'Đồng âm' })
  const cash = await saveWord({ deckId, en: 'bank', meaning: 'ngân hàng' })
  const river = await saveWord({ deckId, en: 'bank', meaning: 'bờ sông' })
  const c = await readCatalog()
  const plan = (meaning) =>
    planWords([{ line: 1, word: { en: 'bank', meaning, notes: 'Ghi chú' } }], c, 'Đồng âm')
  expect(plan('bờ hồ').planned[0].error).toBeTruthy()
  await commitWords(plan('ngân hàng'), true)
  expect((await db.words.get(cash)).notes).toBe('Ghi chú')
  expect((await db.words.get(river)).notes).toBe('')
})

test('v4 → v5 và thay thế bằng tệp v2 cũ giữ thẻ, sửa cá nhân và nhận Unit bổ sung', async () => {
  await rate({ id: 'approve', run: 'before', rating: 2 })
  const original = await db.cards.get('approve')
  await db.words.update('approve', {
    notes: 'nghĩa trong dự án',
    updatedAt: Date.now() + 100,
    level: 'B2',
  })
  await db.words.delete('nuance')
  await db.meta.put({ id: 'starter', version: 4 })
  const old = await backup()
  delete old.contentVersion
  await seed()
  const copy = (await db.meta.get('before-update')).backup
  expect(copy.tables).toEqual(old.tables)
  inspectBackup(copy)
  await restore(old, true)
  await seed()
  expect(await db.words.get('nuance')).toBeTruthy()
  expect(await db.words.get('approve')).toMatchObject({ level: 'B2', notes: 'nghĩa trong dự án' })
  expect(await db.cards.get('approve')).toEqual(original)
  expect(await db.reviews.count()).toBe(1)
})

test('bản sao lưu từ chối kết quả sai ID Unit, từ ngoài Unit và điểm vượt tổng', async () => {
  const copy = await backup()
  const result = {
    id: 'try',
    title: 'Viết',
    kind: 'recall',
    detail: '1/1',
    courseId: 'a1-01',
    at: Date.now(),
    total: 1,
    correct: 1,
    recalled: ['name'],
  }
  copy.tables.attempts.push(result)
  inspectBackup(copy)
  for (const changes of [{ courseId: 'a1-99' }, { recalled: ['bias'] }, { correct: 2 }]) {
    copy.tables.attempts[0] = { ...result, ...changes }
    await expect(restore(copy, true)).rejects.toThrow('lộ trình')
  }
  expect(await db.attempts.count()).toBe(0)
})
