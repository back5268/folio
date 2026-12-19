import { test, expect } from '@playwright/test'
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 800],
]
const themes = ['Xanh thông', 'Chàm', 'Đất nung', 'Xanh sương']
for (const [i, [width, height]] of sizes.entries()) {
  test(
    width + '×' + height + ' · thẻ, hộp thoại, bài học, nhập và đoạn văn',
    async ({ page: p }) => {
      test.setTimeout(60000)
      const issues = []
      p.on('pageerror', (e) => issues.push(e.message))
      p.on('console', (m) => {
        if (m.type() === 'error') issues.push(m.text().slice(0, 200))
      })
      const check = async (name) => {
        await p.waitForTimeout(140)
        const overflow = await p.evaluate(() => {
          const w = document.documentElement.clientWidth
          const bad = [
            ...document.querySelectorAll(
              'main h1,main h2,main button:not(.lookup),.word-row span,.flash-body,.lesson-body,.popup-inner,.passage,.answers button,.page-heading,.study,.stack,.field',
            ),
          ]
            .filter(
              (el) =>
                el.clientWidth &&
                el.scrollWidth > el.clientWidth + 3 &&
                !el.classList.contains('flip-hit'),
            )
            .map((el) => [el.localName, el.className, el.scrollWidth - el.clientWidth])
          return [document.documentElement.scrollWidth - w, ...bad.slice(0, 6)]
        })
        if (overflow.length > 1 || overflow[0] > 1) issues.push([name, overflow])
        if (process.env.FOLIO_SCREENSHOTS)
          await p.screenshot({
            path: process.env.FOLIO_SCREENSHOTS + '/' + width + '-' + name + '.png',
            fullPage: true,
          })
      }
      await p.setViewportSize({ width, height })
      await p.emulateMedia({ colorScheme: i % 2 ? 'dark' : 'light' })
      const click = (name) => p.getByRole('button', { name, exact: true }).click()
      await p.goto('#/')
      await expect(p.getByText('Bắt đầu học', { exact: true })).toBeVisible()
      await click('Cài đặt')
      await p
        .getByRole('dialog')
        .getByRole('button', { name: themes[i % 4] })
        .click()
      await p.keyboard.press('Escape')
      await check('today')
      await p.goto('#/tu-vung')
      await p.locator('.deck-cover').first().waitFor()
      await check('library')
      await p.goto('#/tu-vung/office')
      await click('Thêm từ')
      const word = 'interdepartmental collaboration'
      await p.getByLabel('Từ hoặc cụm từ').fill(word)
      await p.getByLabel('Nghĩa tiếng Việt').fill('sự hợp tác giữa các phòng ban')
      await p.getByText('Thông tin chi tiết', { exact: true }).click()
      await p
        .getByLabel('Câu ví dụ', { exact: true })
        .fill(
          'The director encouraged interdepartmental collaboration to resolve outstanding customer requests before the new branch opened to the public on Monday morning.',
        )
      await p
        .getByLabel('Bản dịch', { exact: true })
        .fill(
          'Giám đốc khuyến khích hợp tác giữa các phòng ban để giải quyết các yêu cầu còn tồn đọng của khách hàng trước khi chi nhánh mới mở cửa vào sáng thứ Hai.',
        )
      await check('edit')
      if (width <= 390) {
        await p.setViewportSize({ width, height: 430 })
        const input = p.getByLabel('Bản dịch', { exact: true })
        await input.focus()
        await input.scrollIntoViewIfNeeded()
        await expect(input).toBeInViewport()
        await check('short-view')
        await p.setViewportSize({ width, height })
      }
      await click('Lưu từ')
      await expect(p.locator('.word-row b').filter({ hasText: word })).toBeVisible()
      await p.goto('#/tu-vung/office/the')
      await p.locator('.flash-area').waitFor()
      await check('card')
      await p.locator('.flash-face:not([inert]) .flip-hit').click()
      await p.locator('.grades button').first().waitFor()
      await check('answer')
      for (let i = 0; i < 20; i++) {
        await p.keyboard.press('ArrowRight')
        await expect(p.locator('.pager b')).toHaveText(String(i + 2))
      }
      await expect(p.locator('.flash-face:not([inert]) h1')).toHaveText(word)
      await check('long')
      await p.keyboard.press('Space')
      await p.locator('.grades button').first().waitFor()
      await check('long-answer')
      await p.goto('#/ngu-phap/relative/phan-tich')
      await p.locator('.parts button').nth(1).click()
      await check('lesson')
      await p.goto('#/du-lieu')
      await p.locator('input[type=file]').setInputFiles('templates/vocabulary-template.csv')
      await p.getByText('Xác nhận nhập', { exact: true }).waitFor()
      await check('import')
      await p.goto('#/on-tap/toeic')
      await p.getByRole('combobox', { name: 'Phần thi' }).selectOption('6')
      await click('Bắt đầu')
      await p.locator('.passage').waitFor()
      await check('passage')
      await p.locator('.answers button').first().click()
      await click('Kiểm tra')
      await check('explanation')
      expect(issues).toEqual([])
    },
  )
}
