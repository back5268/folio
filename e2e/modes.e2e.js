import { test, expect } from '@playwright/test'
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
const select = (p, name, value) =>
  p.getByRole('combobox', { name, exact: true }).selectOption(value)
const field = (p, name) => p.getByLabel(name, { exact: true })
test('Cả tám chế độ sử dụng thư viện và ghi kết quả', async ({ page: p }) => {
  const issues = []
  p.on('pageerror', (e) => issues.push(e.message))
  for (const mode of [
    'the',
    'danh-sach',
    'hoc',
    'trac-nghiem',
    'viet',
    'dien-tu',
    'ghep',
    'kiem-tra',
  ]) {
    await p.goto('#/tu-vung/office/' + mode)
    if (mode === 'the') {
      await p.locator('.flash-area').waitFor()
      await p.keyboard.press('Space')
      await expect(p.locator('.grades small').first()).toContainText('phút')
      await p.keyboard.press('1')
      await expect(p.locator('.pager b')).toHaveText('2')
    } else if (mode === 'danh-sach') {
      await expect(p.locator('.word-row')).toHaveCount(20)
      await p.locator('.word-list input[type=search]').fill('phe duyet')
      await expect(p.locator('.word-row')).toHaveCount(2)
      await click(p, 'Chọn nhiều')
      await click(p, 'Chọn tất cả')
      await click(p, 'Áp dụng')
      await expect(p.locator('.star-btn[aria-pressed=true]')).toHaveCount(2)
    } else {
      await field(p, 'Số câu hỏi').fill('1')
      if (mode === 'kiem-tra') {
        await field(p, 'Thời gian kiểm tra').fill('2')
        await select(p, 'Dạng câu hỏi', 'write')
      }
      await click(p, 'Bắt đầu')
      if (mode === 'ghep') {
        await p.locator('.pairing button').first().click()
        await p.locator('.pairing button').last().click()
        await click(p, 'Xem kết quả')
        await expect(p.getByText(/Đã ghép 1 cặp/)).toBeVisible()
      } else if (mode === 'kiem-tra') {
        await expect(p.getByRole('timer')).toBeVisible()
        await field(p, 'Câu trả lời').fill('a test')
        await p.getByText('Tạm rời bài').click()
        await p.goto('#/tu-vung/office/kiem-tra')
        await expect(field(p, 'Câu trả lời')).toHaveValue('a test')
        await click(p, 'Nộp bài')
        await click(p, 'Xác nhận nộp')
        await expect(p.getByText(/Đúng 0 · Sai 1/)).toBeVisible()
        await click(p, 'Tạo bài khác')
        await expect(field(p, 'Số câu hỏi')).toBeVisible()
      } else {
        if (['hoc', 'trac-nghiem'].includes(mode))
          await p.locator('.answers button').first().click()
        else await field(p, 'Câu trả lời').fill('wronganswer')
        await click(p, 'Kiểm tra')
        await expect(p.locator('.feedback')).toBeVisible()
        await click(p, 'Xem kết quả')
        await expect(p.locator('.quiz-results')).toBeVisible()
      }
    }
  }
  expect(issues).toEqual([])
})
test('Học Part 5 đúng số lượng, tra từ, lưu câu, thi tự nộp', async ({ page: p }) => {
  await p.clock.install()
  await p.goto('#/on-tap/toeic')
  await field(p, 'Số câu').fill('2')
  await click(p, 'Bắt đầu')
  await expect(p.getByText(/Câu 1\/2$/)).toBeVisible()
  await click(p, 'Lưu câu khó')
  await expect(p.getByText('Đã lưu', { exact: true })).toBeVisible()
  await p.locator('.answers button').nth(2).click()
  await click(p, 'Kiểm tra')
  await p
    .locator('.exam .tip')
    .getByRole('button', { name: /Tra từ/ })
    .click()
  await expect(p.getByRole('dialog')).toBeVisible()
  await p.keyboard.press('Escape')
  await click(p, 'Câu tiếp theo')
  await click(p, 'Nộp bài')
  await click(p, 'Xác nhận nộp')
  await click(p, 'Tạo bài khác')
  await select(p, 'Nguồn câu', 'saved')
  await expect(p.getByText('1 câu phù hợp')).toBeVisible()
  await select(p, 'Chế độ', 'test')
  await field(p, 'Số phút · 0 để tắt đồng hồ').fill('1')
  await click(p, 'Bắt đầu')
  await expect(p.getByRole('timer')).toBeVisible()
  await p.clock.fastForward(62000)
  await expect(p.getByText(/Bỏ trống 1/)).toBeVisible()
})
test('Anki, dữ liệu có lỗi, mã HTML và các mẫu JSON', async ({ page: p }) => {
  await p.goto('#/du-lieu')
  await field(p, 'Hoặc dán dữ liệu').fill(
    '#separator:Tab\n#html:true\n#columns:Front\tBack\tTags\tDeck\nscarf\t/skar:f/<br>noun<br>khăn choàng<br><img src=x onerror="window.bad=true">\ta b\tWardrobe\nempty\t\t\tWardrobe',
  )
  await expect(p.getByText(/1 trùng|1 lỗi/)).toBeVisible()
  await click(p, 'Xác nhận nhập')
  await expect(p.getByText(/Đã nhập 1 mục/)).toBeVisible()
  for (const name of ['grammar', 'exercises', 'toeic-part5', 'toeic-part6', 'vocabulary']) {
    await p.locator('input[type=file]').setInputFiles('templates/' + name + '-template.json')
    await click(p, 'Xác nhận nhập')
    await expect(p.getByText(/Đã nhập [14] mục/)).toBeVisible()
  }
  await p.goto('#/tu-vung')
  await p.getByRole('link', { name: /Wardrobe/ }).click()
  await p.getByText('scarf', { exact: true }).click()
  await expect(p.getByRole('dialog')).toContainText('onerror')
  expect(await p.evaluate(() => window.bad)).toBeUndefined()
})
test('Web Speech mô phỏng, đọc lại và dừng', async ({ page: p }) => {
  await p.addInitScript(() => {
    window.samples = []
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text
      }
    }
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () =>
          ['en-US', 'en-GB'].map((lang) => ({ lang, name: 'Voice ' + lang, voiceURI: lang })),
        speak(msg) {
          window.samples.push([msg.text, msg.lang, msg.rate])
          msg.onstart()
        },
        cancel() {
          window.samples.push('stop')
        },
        addEventListener() {},
        removeEventListener() {},
      },
    })
  })
  await p.goto('#/tu-vung/office/the')
  await click(p, 'Cài đặt')
  await select(p, 'Giọng đọc', 'en-GB')
  await select(p, 'Tốc độ đọc', '1.2')
  await p.keyboard.press('Escape')
  await click(p, 'Nghe phát âm · approve')
  await click(p, 'Dừng đọc')
  expect(await p.evaluate(() => window.samples)).toEqual([['approve', 'en-GB', 1.2], 'stop'])
})
test('Tự đánh giá dịch và đưa ngữ pháp vào lịch FSRS', async ({ page: p }) => {
  await p.goto('#/ngu-phap/to-be/luyen-tap')
  for (let i = 0; i < 4; i++) {
    await click(p, 'Xem đáp án')
    await click(p, 'Câu tiếp theo')
  }
  await field(p, 'Câu trả lời').fill('Do you have time this evening?')
  await click(p, 'Kiểm tra')
  await expect(p.getByText(/Gợi ý · Are you free tonight/)).toBeVisible()
  await click(p, 'Đạt yêu cầu')
  await click(p, 'Xem kết quả')
  await expect(p.getByText('Đúng 1/5 câu')).toBeVisible()
  await p.goto('#/on-tap/ngu-phap')
  await select(p, 'Bài học', 'to-be')
  await click(p, 'Xem đáp án')
  await p.locator('.grades button').nth(1).click()
  await expect(p.getByText(/Lịch ôn ·/)).toBeVisible()
})
