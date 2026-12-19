import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
const button = (p, name) => p.getByRole('button', { name, exact: true })
const click = (p, name) => button(p, name).click()
const link = (p, name) => p.getByRole('link', { name, exact: true }).click()
const field = (p, name) =>
  name === 'Âm lượng phản hồi'
    ? p.getByLabel(name, { exact: true })
    : p.getByRole('combobox', { name, exact: true })
const audioProbe = (p) =>
  p.addInitScript(() => {
    window.notes = []
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      window.notes.push(this.frequency.value)
      return start.apply(this, args)
    }
  })
const notes = (p) => p.evaluate(() => window.notes)
// Read Folio's shuffled questions and durable results. All writes come from UI events.
const read = (p, name) =>
  p.evaluate(
    (table) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open('folio-learning')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const db = request.result
          const query = db.transaction(table).objectStore(table).getAll()
          query.onsuccess = () => {
            db.close()
            resolve(query.result)
          }
          query.onerror = () => reject(query.error)
        }
      }),
    name,
  )
async function bookmark(p) {
  const path = new URL(p.url()).hash.slice(1).split('?')[0]
  let value
  await expect
    .poll(async () => {
      value = (await read(p, 'bookmarks')).find((row) => row.id === path)?.value
      return !!value
    })
    .toBeTruthy()
  return value
}
async function rate(p, n = 2) {
  await p.locator('.flash-face:not([inert]) .flip-hit').click()
  await p.locator('.grades button').nth(n).click()
}
async function answer(p, q, wrong = false) {
  if (q.options) await p.locator('.quiz .answers button').nth(q.options.indexOf(q.answer)).click()
  else await p.locator('.quiz .response').fill(wrong ? 'incorrect spelling' : q.answer)
  await click(p, 'Kiểm tra')
  if (q.requiredWord) await click(p, 'Đạt yêu cầu')
  await expect(p.locator('.feedback')).toContainText(wrong ? 'Chưa đúng' : 'Chính xác')
}
async function quiz(p, number) {
  await expect(p.locator('.quiz')).toBeVisible()
  const { items } = await bookmark(p)
  expect(items.length).toBe(number)
  for (const [i, q] of items.entries()) {
    await answer(p, q)
    await click(p, i === number - 1 ? 'Xem kết quả' : 'Câu tiếp theo')
  }
  await expect(p.locator('.quiz-results')).toBeVisible()
}
async function exam(p, number) {
  await expect(p.locator('.exam')).toBeVisible()
  const { test: items } = await bookmark(p)
  expect(items.length).toBe(number)
  for (const [i, q] of items.entries()) {
    await expect(p.locator('.exam h2')).toHaveText(q.prompt)
    if (q.options) await p.locator('.exam .answers button').nth(q.options.indexOf(q.answer)).click()
    else await p.locator('.exam input').fill(q.answer)
    await click(p, i === number - 1 ? 'Kết thúc bài' : 'Câu tiếp theo')
  }
  await click(p, 'Xác nhận nộp')
  await expect(p.getByText('100% chính xác')).toBeVisible()
}
test('A1 · buổi đầu, tự đánh giá đủ, viết, ngữ pháp, đặt câu, kiểm tra, mở Unit 02', async ({
  page: p,
}) => {
  test.setTimeout(90000)
  await audioProbe(p)
  await p.goto('#/')
  await expect(p.locator('.target-panel')).toContainText('0 / 30')
  expect(await notes(p)).toEqual([])
  await click(p, 'Cài đặt')
  await field(p, 'Từ mới mỗi ngày').selectOption('10')
  await p.keyboard.press('Escape')
  await click(p, 'Bắt đầu học')
  for (let i = 0; i < 10; i++) {
    await expect(p.locator('.pager b')).toHaveText(String(i + 1))
    await rate(p)
  }
  await expect(p.getByText('Đã tự đánh giá 10/10 từ')).toBeVisible()
  expect(await notes(p)).toEqual([...Array(9).fill(440), 523, 659, 784, 1047])
  const cards = await read(p, 'cards')
  expect(cards).toHaveLength(10)
  await click(p, 'Viết từ theo nghĩa')
  await expect(p.locator('.response')).toBeVisible()
  const { items } = await bookmark(p)
  expect(items).toHaveLength(10)
  for (const [i, q] of items.entries()) {
    if (i === 2) {
      await p.locator('.response').fill(q.answer.slice(0, 2))
      await click(p, 'Tạm dừng')
      await expect(button(p, 'Tiếp tục học')).toBeVisible()
      await p.reload()
      await click(p, 'Tiếp tục học')
      await expect(p.locator('.response')).toHaveValue(q.answer.slice(0, 2))
    }
    await answer(p, q)
    await click(p, i === 9 ? 'Xem kết quả' : 'Câu tiếp theo')
  }
  await click(p, 'Ngữ pháp và bài tập')
  await expect(p.locator('.rule-card')).toContainText('To Be')
  await click(p, 'Làm bài tập')
  await quiz(p, 3)
  expect((await notes(p)).slice(-3)).toEqual([440, 554, 659])
  await click(p, 'Đặt câu')
  await expect(p.locator('.quiz')).toBeVisible()
  const sentences = (await bookmark(p)).items
  for (const q of sentences.slice(0, 2)) {
    await answer(p, q)
    await click(p, 'Câu tiếp theo')
  }
  await p.locator('.response').fill('student')
  await click(p, 'Kiểm tra')
  await expect(button(p, 'Đạt yêu cầu')).toBeDisabled()
  await click(p, 'Sửa câu')
  await p.locator('.response').fill('I am a student from Hue.')
  await click(p, 'Kiểm tra')
  await click(p, 'Đạt yêu cầu')
  await click(p, 'Xem kết quả')
  await click(p, 'Kiểm tra cuối Unit')
  await exam(p, 5)
  expect((await notes(p)).slice(-3)).toEqual([523, 659, 784])
  await click(p, 'Xem tổng kết')
  await expect(p.getByText('Tổng kết buổi học')).toBeVisible()
  await expect(p.locator('main')).toContainText('21 câu đúng')
  await expect(p.locator('main')).toContainText('Family & people')
  expect((await read(p, 'sessions')).find((r) => !r.free).completed).toEqual([0, 1, 2, 3, 4])
  expect(await read(p, 'cards')).toEqual(cards)
  expect(await read(p, 'reviews')).toHaveLength(10)
  await link(p, 'Về Hôm nay')
  await expect(p.locator('.hero')).toContainText('Unit 02')
  await expect(p.locator('.target-panel')).toContainText('10 / 10')
  await p.goto('#/du-lieu')
  const downloaded = p.waitForEvent('download')
  await click(p, 'Sao lưu toàn bộ')
  const payload = JSON.parse(await readFile(await (await downloaded).path(), 'utf8'))
  expect(payload.tables.attempts.filter((a) => a.courseId)).toHaveLength(4)
})
test('360 px · điểm bắt đầu, bài ngắn, kiểm tra nhanh và chuyển mục tiêu TOEIC', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 800 })
  await p.goto('#/')
  await field(p, 'Bắt đầu từ').selectOption('A2')
  await field(p, 'Thời lượng buổi học').selectOption('10')
  await expect(p.locator('.hero')).toContainText('On the move')
  await expect(p.locator('.plan')).toContainText('Kiểm tra cuối buổi')
  await click(p, 'Bắt đầu học')
  await p.locator('.flash-face:not([inert]) .flip-hit').click()
  await expect(p.locator('.grades')).toBeVisible()
  const rect = await p.locator('.grades').boundingBox()
  expect(rect.y + rect.height).toBeLessThan(735)
  await p.locator('.grades button').nth(2).click()
  await expect(p.locator('.pager b')).toHaveText('2')
  await p.reload()
  await expect(p.getByText('Buổi học đang tạm dừng')).toBeVisible()
  await click(p, 'Tiếp tục')
  await expect(p.locator('.pager b')).toHaveText('2')
  for (let i = 1; i < 5; i++) await rate(p)
  await click(p, 'Viết từ theo nghĩa')
  await quiz(p, 5)
  await click(p, 'Kiểm tra cuối buổi')
  await exam(p, 5)
  await click(p, 'Xem tổng kết')
  await link(p, 'Về Hôm nay')
  await link(p, 'Kiểm tra nhanh')
  await exam(p, 3)
  await link(p, 'Về lộ trình')
  await expect(p.locator('.path-cover')).toContainText('1/8 Unit')
  await expect(p.locator('.syllabus details[open] summary')).toContainText('A day away')
  await field(p, 'Mục tiêu học').selectOption('TOEIC')
  await link(p, 'Hôm nay')
  await expect(p.locator('.hero')).toContainText('Office requests')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  expect(await read(p, 'reviews')).toHaveLength(5)
})
test('Ôn sau một phút · lịch đến hạn chỉ ghi một lần, luyện sớm giữ lịch', async ({ page: p }) => {
  await p.clock.install()
  await p.goto('#/lo-trinh/a1-01/the')
  await rate(p, 0)
  await expect(p.locator('.pager b')).toHaveText('2')
  await p.clock.fastForward(120000)
  await p.goto('#/on-tap')
  await link(p, 'Ôn ngay')
  await expect(p.locator('.flash-face:not([inert]) h1')).toHaveText('name')
  await rate(p)
  await expect(p.getByText('Đã tự đánh giá 1/1 từ')).toBeVisible()
  await click(p, 'Học lại')
  await rate(p)
  await expect(p.getByText('Đã tự đánh giá 1/1 từ')).toBeVisible()
  expect(await read(p, 'reviews')).toHaveLength(2)
  expect((await read(p, 'cards'))[0].reps).toBe(2)
})
test('C1 · chặn đi tắt, đạt ba bài kiểm tra nhanh và nộp bài tổng hợp', async ({ page: p }) => {
  await p.goto('#/lo-trinh/C1/tong-hop')
  await expect(p.getByText('Bài chưa mở')).toBeVisible()
  await link(p, 'Xem lộ trình')
  for (let i = 0; i < 3; i++) {
    await p.getByRole('link', { name: /Kiểm tra nhanh · 3 câu/ }).click()
    await exam(p, 3)
    await link(p, 'Về lộ trình')
  }
  await link(p, 'Làm bài')
  await exam(p, 9)
  await link(p, 'Về lộ trình')
  await expect(p.locator('.path-cover')).toContainText('Đã hoàn thành')
  expect(await read(p, 'cards')).toHaveLength(0)
})
test('Năm kỹ năng · lỗi chính tả, luyện lại, âm lượng và tắt âm', async ({ page: p }) => {
  await audioProbe(p)
  await p.goto('#/lo-trinh/student/tu')
  await expect(p.locator('.quiz')).toBeVisible()
  const { items } = await bookmark(p)
  await answer(p, items[0], true)
  expect(await notes(p)).toEqual([330, 294])
  for (const q of items.slice(1)) {
    await click(p, 'Câu tiếp theo')
    await answer(p, q)
  }
  await click(p, 'Xem kết quả')
  await click(p, 'Luyện lại câu sai')
  await answer(p, items[0])
  await click(p, 'Xem kết quả')
  await expect(p.locator('.quiz-results')).toBeVisible()
  expect((await read(p, 'mistakes'))[0].history.map((h) => h.correct)).toEqual([false, true])
  await click(p, 'Cài đặt')
  await field(p, 'Âm lượng phản hồi').fill('65')
  await click(p, 'Nghe thử')
  expect((await notes(p)).slice(-2)).toEqual([523, 659])
  await p.getByRole('switch', { name: 'Âm thanh phản hồi' }).click()
  await expect(field(p, 'Âm lượng phản hồi')).toBeDisabled()
  await expect
    .poll(async () => (await read(p, 'settings')).find((s) => s.id === 'preferences').value.sound)
    .toBe(false)
  await p.keyboard.press('Escape')
  await p.reload()
  await click(p, 'Cài đặt')
  await expect(field(p, 'Âm lượng phản hồi')).toBeDisabled()
  await expect(field(p, 'Âm lượng phản hồi')).toHaveValue('65')
  await p.keyboard.press('Escape')
  const round = await bookmark(p)
  await answer(p, round.items[0], true)
  expect(await notes(p)).toEqual([])
  expect(await read(p, 'cards')).toHaveLength(0)
})

test('Khôi phục bản v2 khi tạm dừng bài viết, tiếp tục và giữ đúng lịch cũ', async ({
  page: p,
}) => {
  await p.goto('#/')
  await click(p, 'Bắt đầu học')
  await rate(p)
  await expect(p.locator('.pager b')).toHaveText('2')
  await click(p, 'Bỏ qua mục')
  await p.locator('.response').fill('bai lam do')
  await click(p, 'Tạm dừng')
  await expect(button(p, 'Tiếp tục học')).toBeVisible()
  await p.goto('#/du-lieu')
  const downloaded = p.waitForEvent('download')
  await click(p, 'Sao lưu toàn bộ')
  const buffer = await readFile(await (await downloaded).path())
  const copy = JSON.parse(buffer)
  expect(copy.tables.sessions.find((r) => !r.free).completed).toEqual([])
  expect(copy.tables.bookmarks.find((b) => b.id.includes('goi-nho')).value.draft).toBe('bai lam do')
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'paused.json', mimeType: 'application/json', buffer })
  await p.getByRole('combobox', { name: 'Cách khôi phục' }).selectOption('replace')
  await click(p, 'Khôi phục')
  await Promise.all([p.waitForEvent('load'), click(p, 'Tôi xác nhận thay thế toàn bộ')])
  await link(p, 'Hôm nay')
  await click(p, 'Tiếp tục học')
  await expect(p.locator('.response')).toHaveValue('bai lam do')
  expect(await read(p, 'cards')).toEqual(copy.tables.cards)
  expect(await read(p, 'reviews')).toEqual(copy.tables.reviews)
})
test('TOEIC · đề tổng hợp có 6 câu Part 5 và đủ bốn câu của một đoạn Part 6', async ({
  page: p,
}) => {
  await p.goto('#/lo-trinh')
  await click(p, 'TOEIC')
  await click(p, 'Học từ TOEIC')
  for (let i = 0; i < 3; i++) {
    await p.getByRole('link', { name: /Kiểm tra nhanh · 3 câu/ }).click()
    await exam(p, 3)
    await link(p, 'Về lộ trình')
  }
  await link(p, 'Làm bài')
  await expect(p.locator('.exam')).toBeVisible()
  const { test: items } = await bookmark(p)
  expect(items.filter((q) => q.part === 5)).toHaveLength(6)
  expect(items.filter((q) => q.part === 6).map((q) => q.number)).toEqual([1, 2, 3, 4])
  expect(new Set(items.slice(-4).map((q) => q.passageId)).size).toEqual(1)
  await exam(p, 10)
  await link(p, 'Về lộ trình')
  await expect(p.locator('.path-cover')).toContainText('Đã hoàn thành')
  expect(await read(p, 'reviews')).toHaveLength(0)
})
test('Ôn ngữ pháp trong kế hoạch, chuyển hoạt động sau khi tự đánh giá', async ({ page: p }) => {
  await p.clock.install()
  await p.goto('#/on-tap/ngu-phap?bai=to-be')
  await click(p, 'Xem đáp án')
  await p.locator('.grades button').first().click()
  await expect(p.getByText(/Đã cập nhật lịch ôn ngữ pháp/)).toBeVisible()
  await p.clock.fastForward(120000)
  await p.goto('#/')
  await expect(p.locator('.plan-row').first()).toContainText('Ôn nhanh ngữ pháp')
  await click(p, 'Bắt đầu học')
  await click(p, 'Xem đáp án')
  await p.locator('.grades button').nth(2).click()
  await click(p, 'Học từ mới')
  await expect(p.locator('.flash-face:not([inert]) h1')).toHaveText('name')
  expect((await read(p, 'sessions')).find((r) => !r.free).completed).toEqual([0])
  expect((await read(p, 'reviews')).filter((r) => r.grammar)).toHaveLength(2)
})
