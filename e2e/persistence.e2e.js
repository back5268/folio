import { test, expect, chromium } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('Đóng trình duyệt, mở lại cùng hồ sơ và học tiếp đúng thẻ', async ({ baseURL }) => {
  const profile = await mkdtemp(join(tmpdir(), 'folio-test-'))
  const issues = []
  async function visit(run) {
    const context = await chromium.launchPersistentContext(profile, {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      baseURL,
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      reducedMotion: 'reduce',
    })
    try {
      const page = context.pages()[0] || (await context.newPage())
      page.on('pageerror', (e) => issues.push(e.message))
      await page.goto('#/')
      await run(page)
    } finally {
      await context.close()
    }
  }
  try {
    await visit(async (p) => {
      await p.getByRole('button', { name: 'Bắt đầu học' }).click()
      await p.locator('.flash-face:not([inert]) .flip-hit').click()
      await p.locator('.grades button').nth(2).click()
      await expect(p.locator('.pager b')).toHaveText('2')
    })
    await visit(async (p) => {
      await p.getByRole('button', { name: 'Tiếp tục học', exact: true }).click()
      await expect(p.locator('.pager b')).toHaveText('2')
      await expect(p.locator('.flash-face:not([inert]) h1')).toHaveText('student')
      await p.getByRole('button', { name: 'Kết thúc', exact: true }).click()
      await p.getByRole('button', { name: 'Xác nhận kết thúc' }).click()
      await expect(p.getByText(/1 từ mới · 0 từ đã ôn/)).toBeVisible()
      await p.goto('#/tu-vung/first-steps')
      await p.locator('.word-row button').first().click()
      await expect(p.getByText(/Lần tiếp theo/)).toBeVisible()
    })
    expect(issues).toEqual([])
  } finally {
    await rm(profile, { recursive: true, force: true })
  }
})
