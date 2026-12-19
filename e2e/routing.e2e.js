import { test, expect } from '@playwright/test'

const routes = [
  ['/lo-trinh', '.path-page'],
  ['/lo-trinh?bac=A2&unit=a2-01', '.path-tabs button[aria-pressed=true]:has-text("A2")'],
  ['/lo-trinh/a1-01/the', '.flash-area'],
  ...['goi-nho', 'ngu-phap-unit', 'dat-cau', 'kiem-tra', 'thu-suc', 'cuoi-buoi'].map((stage) => [
    '/lo-trinh/a1-01/' + stage,
    '.activity h1',
  ]),
  ['/lo-trinh/student/tu', '.activity h1'],
  ['/lo-trinh/hom-nay/sua-loi', '.activity h1'],
  ['/lo-trinh/C1/tong-hop', 'h2:text-is("Bài chưa mở")'],
  ['/tu-vung', '.deck-grid'],
  ['/tu-vung/office', '.deck-header'],
  ...['the', 'hoc', 'trac-nghiem', 'viet', 'ghep', 'dien-tu', 'kiem-tra', 'danh-sach'].map(
    (mode) => ['/tu-vung/office/' + mode, '.modes a[aria-current=page]'],
  ),
  ['/tu-vung/yeu-thich', 'h2:text-is("Chưa có từ nào được đánh dấu")'],
  ['/tu-vung/tu-moi/the', '.flash-area'],
  ['/tu-vung/den-han/the', 'h2:text-is("Chưa có từ trong lượt này")'],
  ['/tu-vung/van-dung/viet', '.study'],
  ['/tu-vung/chua-nho', '.deck-header'],
  ['/tu-vung/hay-sai', 'h2:text-is("Chưa có từ trong lượt này")'],
  ['/tu-vung/tong-hop/kiem-tra', '.study'],
  ['/ngu-phap', '.lesson-item'],
  ['/ngu-phap/to-be', '.lesson-body'],
  ...['cong-thuc', 'phan-tich', 'loi-thuong-gap', 'luyen-tap', 'kiem-tra'].map((step) => [
    '/ngu-phap/to-be/' + step,
    '.lesson-steps a[aria-current=page]',
  ]),
  ['/on-tap', '.review-grid'],
  ['/on-tap/toeic', 'h1:text-is("Luyện TOEIC")'],
  ['/on-tap/loi-sai', 'h1:text-is("Sổ tay lỗi sai")'],
  ['/on-tap/lich-su', 'h1:text-is("Lịch sử học")'],
  ['/on-tap/thong-ke', 'h1:text-is("Tiến độ học tập")'],
  ['/on-tap/ngu-phap?bai=to-be', 'h1:text-is("Ôn nhanh ngữ pháp")'],
  ['/on-tap/tong-ket?id=missing', 'h2:text-is("Không tìm thấy buổi học")'],
  ['/du-lieu', 'h1:text-is("Dữ liệu của bạn")'],
  ['/du-lieu?bo=office', 'h1:text-is("Dữ liệu của bạn")'],
  ['/khong-ton-tai', 'h2:text-is("Không tìm thấy trang")'],
]

for (const [path, selector] of routes) {
  test('Mở trực tiếp, tải lại, về nhà, Back và Forward · ' + path, async ({ page, baseURL }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('response', (response) => {
      if (response.status() >= 400 || !response.url().startsWith(baseURL))
        errors.push([response.status(), response.url()])
    })
    const url = baseURL + '#' + path
    const checkRoute = async () => {
      await expect(page).toHaveURL(url)
      await expect(page.locator(selector).first()).toBeVisible()
    }
    expect((await page.goto(url)).status()).toBe(200)
    await checkRoute()
    const links = await page.locator('a[href]').evaluateAll((nodes) => nodes.map((a) => a.href))
    expect(links.filter((href) => !href.startsWith(baseURL + '#/'))).toEqual([])
    expect((await page.reload()).status()).toBe(200)
    await checkRoute()
    await page.getByRole('link', { name: 'Folio · Trang chủ' }).click()
    await expect(page).toHaveURL('#/')
    await expect(page.locator('.hero')).toBeVisible()
    await page.goBack()
    await checkRoute()
    await page.goForward()
    await expect(page).toHaveURL('#/')
    await expect(page.locator('.hero')).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('Trang chủ, tài nguyên tĩnh, điều hướng chính và phím tắt đến nội dung', async ({
  page,
  baseURL,
}) => {
  expect((await page.goto(baseURL)).status()).toBe(200)
  await expect(page.locator('.hero')).toBeVisible()
  const icon = await page.locator('link[rel=icon]').getAttribute('href')
  expect(new URL(icon, baseURL).href).toBe(baseURL + 'folio.svg')
  expect((await page.request.get(icon)).headers()['content-type']).toContain('image/svg+xml')
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' })
  for (const path of ['lo-trinh', 'tu-vung', 'ngu-phap', 'on-tap', '']) {
    await nav.locator(`a[href="#/${path}"]`).click()
    await expect(page).toHaveURL('#/' + path)
    await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', '#/' + path)
  }
  await page.goto('#/lo-trinh?bac=A2')
  await expect(page.locator('.path-cover')).toBeVisible()
  await page.locator('.skip-link').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await expect(page).toHaveURL('#/lo-trinh?bac=A2')
})

for (const section of ['tu-vung', 'ngu-phap', 'on-tap']) {
  test('Chuyển hướng trong ' + section, async ({ page }) => {
    await page.goto('#/' + section + '/khong-ton-tai')
    await expect(page).toHaveURL('#/' + section)
    await expect(page.locator('main h1')).toBeVisible()
  })
}
