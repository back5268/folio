import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
const field = (p, label) => p.getByLabel(label, { exact: true })
const errors = new Map()
test.beforeEach(({ page }) => {
  const list = []
  errors.set(page, list)
  page.on('pageerror', (e) => list.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') list.push(m.text())
  })
})
test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([])
  errors.delete(page)
})
async function backup(p) {
  const event = p.waitForEvent('download')
  await click(p, 'Sao lưu toàn bộ')
  const download = await event
  return JSON.parse(await readFile(await download.path(), 'utf8'))
}
test('01 · Tạo bộ, thêm nhanh, đánh giá và tải lại lịch ôn', async ({ page: p }) => {
  await p.goto('#/tu-vung')
  await click(p, 'Tạo bộ từ')
  await field(p, 'Tên bộ từ').fill('Bài của tôi')
  await click(p, 'Lưu bộ từ')
  await click(p, 'Thêm từ')
  await field(p, 'Từ hoặc cụm từ').fill('sunrise')
  await field(p, 'Nghĩa tiếng Việt').fill('bình minh')
  await click(p, 'Lưu từ')
  await p.getByRole('link', { name: 'Học thẻ' }).click()
  await p.locator('.flash-face:not([inert]) .flip-hit').click()
  await expect(p.locator('.grades button')).toHaveCount(4)
  await p.locator('.grades button').nth(2).click()
  await expect(p.getByText('Đã tự đánh giá 1/1 từ')).toBeVisible()
  await p.reload()
  await p.getByRole('link', { name: 'Bài của tôi' }).click()
  await p.locator('.word-row button').first().click()
  await expect(p.getByText(/Lần tiếp theo/)).toBeVisible()
  await click(p, 'Sửa từ')
  await field(p, 'Nghĩa tiếng Việt').fill('rạng đông')
  await click(p, 'Lưu từ')
  await expect(p.getByText('rạng đông')).toBeVisible()
  await p.goto('#/du-lieu')
  const data = await backup(p)
  expect(data.tables.reviews).toHaveLength(1)
  expect(data.tables.cards[0].reps).toBe(1)
})
test('02 · Lý thuyết, tra từ, luyện, kiểm tra và lưu điểm', async ({ page: p }) => {
  await p.goto('#/ngu-phap/basic-sentence-structure')
  await expect(p.locator('.lesson-example')).toHaveCount(3)
  await p.locator('.lesson-example .lookup').getByText('report', { exact: true }).first().click()
  await expect(p.getByRole('dialog')).toBeVisible()
  await p.keyboard.press('Escape')
  await p
    .getByRole('link', { name: /Luyện tập/ })
    .first()
    .click()
  for (const [i, v] of [
    'The assistant',
    'book',
    'a report',
    'check',
    'They confirm the booking.',
  ].entries()) {
    await p.locator('.answers button').filter({ hasText: v }).first().click()
    await click(p, 'Kiểm tra')
    await expect(p.locator('.feedback')).toContainText('Chính xác')
    await click(p, i === 4 ? 'Xem kết quả' : 'Câu tiếp theo')
  }
  await expect(p.getByText('Đúng 5/5 câu')).toBeVisible()
  await p.getByRole('link', { name: 'Kiểm tra cuối bài' }).click()
  await field(p, 'Câu trả lời').fill('The assistant prints the tickets.')
  await click(p, 'Kiểm tra')
  await click(p, 'Câu tiếp theo')
  await p.locator('.answers button').filter({ hasText: 'early' }).click()
  await click(p, 'Kiểm tra')
  await click(p, 'Xem kết quả')
  await expect(p.getByText('Đúng 2/2 câu')).toBeVisible()
  await p.reload()
  await expect(p.getByText(/Đã nắm vững/)).toBeVisible()
})
test('03 · Sai chính tả, luyện lại, lưu lịch sử', async ({ page: p }) => {
  await p.goto('#/tu-vung/office/viet')
  await field(p, 'Số câu hỏi').fill('1')
  await click(p, 'Bắt đầu')
  await field(p, 'Câu trả lời').fill('wrongword')
  await click(p, 'Kiểm tra')
  const answer = await p.locator('.feedback b').last().innerText()
  await click(p, 'Xem kết quả')
  await p.goto('#/on-tap/loi-sai')
  await expect(p.getByText('wrongword', { exact: true })).toBeVisible()
  await click(p, 'Luyện câu này')
  await field(p, 'Câu trả lời').fill(answer)
  await click(p, 'Kiểm tra')
  await click(p, 'Xem kết quả')
  await click(p, 'Về danh sách lỗi')
  await expect(p.getByText('Lịch sử · 2 lượt')).toBeVisible()
  await click(p, 'Đánh dấu đã hiểu')
  await expect(p.locator('.mistake small')).toContainText('Đã hiểu')
  await p.reload()
  await expect(p.locator('.mistake small').filter({ hasText: 'Đã hiểu' })).toBeVisible()
})
test('04 · Mini test, cờ, tải lại, đoạn văn và lời giải', async ({ page: p }) => {
  await p.goto('#/on-tap/toeic')
  await click(p, 'Làm mini test')
  await p.locator('.answers button').first().click()
  await click(p, 'Đánh dấu')
  await click(p, 'Câu tiếp theo')
  await p.reload()
  await expect(p.getByText(/1 câu đánh dấu/)).toBeVisible()
  await p.locator('.numbers button').nth(6).click()
  await expect(p.locator('.passage .current')).toHaveText('[1]')
  await expect(p.locator('.exam .tip')).toHaveCount(1)
  await click(p, 'Nộp bài')
  await click(p, 'Xác nhận nộp')
  await expect(p.getByText(/Bỏ trống 9/)).toBeVisible()
  await p.getByRole('link', { name: 'Luyện cùng chủ điểm' }).first().click()
  await expect(p).toHaveURL(/ngu-phap.*luyen-tap/)
})
test('05 · TSV, học thử, sao lưu, thay thế an toàn, đối chiếu', async ({ page: p }) => {
  await p.goto('#/du-lieu')
  await p.locator('input[type=file]').setInputFiles('templates/vocabulary-template.tsv')
  await click(p, 'Xác nhận nhập')
  await expect(p.getByText(/Đã nhập 1 mục/)).toBeVisible()
  const first = await backup(p)
  const id = first.tables.decks.find((d) => d.title === 'Nhân sự').id
  await p.goto('#/tu-vung/' + id + '/the')
  await p.locator('.flash-face:not([inert]) .flip-hit').click()
  await p.locator('.grades button').first().click()
  await expect(p.locator('.session-result')).toBeVisible()
  await p.goto('#/du-lieu')
  const learned = await backup(p)
  expect(learned.tables.cards).toHaveLength(1)
  await p.locator('input[type=file]').setInputFiles({
    name: 'copy.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(learned)),
  })
  await p.getByRole('combobox', { name: 'Cách khôi phục' }).selectOption('replace')
  await click(p, 'Khôi phục')
  await Promise.all([p.waitForEvent('load'), click(p, 'Tôi xác nhận thay thế toàn bộ')])
  const after = await backup(p)
  for (const name of ['words', 'decks', 'reviews', 'cards', 'attempts', 'questions', 'lessons'])
    expect(after.tables[name]).toEqual(learned.tables[name])
})
test('06 · Buổi học tạm dừng rồi tải lại', async ({ page: p }) => {
  await p.goto('#/')
  await field(p, 'Thời lượng buổi học').selectOption('20')
  await click(p, 'Bắt đầu học')
  await p.locator('.flash-face:not([inert]) .flip-hit').click()
  await p.locator('.grades button').nth(2).click()
  await expect(p.locator('.pager b')).toHaveText('2')
  await click(p, 'Tạm dừng')
  await expect(p).toHaveURL('#/')
  await p.reload()
  await click(p, 'Tiếp tục học')
  await expect(p.locator('.pager b')).toHaveText('2')
  await click(p, 'Kết thúc')
  await click(p, 'Xác nhận kết thúc')
  await expect(p.getByText(/1 từ mới · 0 từ đã ôn/)).toBeVisible()
  const summary = p.url()
  expect(new URL(summary).hash).toMatch(/^#\/on-tap\/tong-ket\?id=.+/)
  await p.reload()
  await expect(p).toHaveURL(summary)
  await expect(p.getByText(/1 từ mới · 0 từ đã ôn/)).toBeVisible()
})
test('07 · Tạo và chỉnh sửa bài cá nhân, ôn đúng bài từ kết quả', async ({ page: p }) => {
  await p.goto('#/ngu-phap')
  await click(p, 'Tạo bài học')
  await click(p, 'Thêm bài tập')
  const values = {
    title: 'Polite requests',
    subtitle: 'Lời đề nghị',
    goal: 'Nhờ người khác giúp',
    theory: 'Dùng could để đề nghị lịch sự.',
    formula: 'Could you + V?',
    use: 'Dùng khi nhờ ai.',
    cue: 'Could you',
    comparison: 'Could lịch sự hơn can.',
    summary: 'Theo sau you là động từ nguyên mẫu.',
    examples: 'Could you help me? | Bạn giúp mình được không?',
    wrong: 'Could you helps me?',
    right: 'Could you help me?',
    why: 'Sau could dùng nguyên mẫu.',
    '0prompt': 'Could you ___ me?',
    '0answer': 'help',
    '0options': 'help; helps',
    '0explanation': 'Động từ nguyên mẫu sau could.',
  }
  for (const [k, v] of Object.entries(values)) await p.locator('dialog [name="' + k + '"]').fill(v)
  await click(p, 'Lưu bài học')
  await p.getByRole('link', { name: /Polite requests/ }).click()
  await click(p, 'Sửa bài')
  await p.locator('dialog [name="title"]').fill('Making polite requests')
  await click(p, 'Lưu bài học')
  await expect(p.getByRole('heading', { name: 'Making polite requests' })).toBeVisible()
  await p
    .getByRole('link', { name: /Luyện tập/ })
    .first()
    .click()
  await p.locator('.answers button').first().click()
  await click(p, 'Kiểm tra')
  await click(p, 'Xem kết quả')
  await p.locator('.quiz-results').getByRole('link', { name: 'Ôn nhanh và đặt lịch' }).click()
  await expect(p.getByRole('link', { name: 'Making polite requests' })).toBeVisible()
  await p.goto('#/du-lieu')
  const db = (await backup(p)).tables
  expect(db.lessons.find((l) => l.title === 'Making polite requests').questions[0].answer).toBe(
    'help',
  )
})
test('08 · Phiên mới loại từ đã học và bảo toàn dấu trang bộ riêng', async ({ page: p }) => {
  await p.goto('#/tu-vung/office/the')
  await click(p, 'Thẻ tiếp theo')
  await expect(p.locator('.pager b')).toHaveText('2')
  await p.goto('#/')
  await click(p, 'Bắt đầu học')
  await p.locator('.flash-face:not([inert]) .flip-hit').click()
  await p.locator('.grades button').nth(3).click()
  await expect(p.locator('.pager b')).toHaveText('2')
  await click(p, 'Kết thúc')
  await click(p, 'Xác nhận kết thúc')
  await expect(p.getByText(/1 từ mới · 0 từ đã ôn/)).toBeVisible()
  await p.goto('#/')
  await click(p, 'Bắt đầu học')
  await expect(p.locator('.pager b')).toHaveText('1')
  await expect(p.locator('.flash-face:not([inert]) h1')).toHaveText('student')
  await p.goto('#/tu-vung/office/the')
  await expect(p.locator('.pager b')).toHaveText('2')
})
