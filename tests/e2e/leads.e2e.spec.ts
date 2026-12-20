import { expect, test } from '@playwright/test'

// Form có chống bot theo thời gian điền: chờ quá ngưỡng trước khi gửi
const waitHuman = (page: import('@playwright/test').Page) => page.waitForTimeout(2700)

test.describe('Form khách hàng', () => {
  test('liên hệ: báo lỗi, giữ dữ liệu đã nhập, gửi thành công tới trang cảm ơn', async ({ page }) => {
    await page.goto('/lien-he')
    await page.fill('#name-contact', 'Khách E2E')
    await page.fill('#phone-contact', '123')
    await page.fill('#email-contact', 'e2e@example.test')
    await page.fill('#message-contact', 'Cần tư vấn hệ thống camera cho văn phòng 200m2')
    await page.check('input[name=consent]')
    await waitHuman(page)
    await page.click('button[type=submit]')
    await expect(page.getByText('Số điện thoại chưa đúng')).toBeVisible()
    await expect(page.locator('#name-contact')).toHaveValue('Khách E2E')

    await page.fill('#phone-contact', '0901 234 567')
    await page.check('input[name=consent]')
    await page.click('button[type=submit]')
    await page.waitForURL(/\/cam-on\?ma=RFQ-/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('đã nhận yêu cầu')
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
  })

  test('báo giá: điền sẵn model từ trang tìm kiếm, thêm dòng sản phẩm', async ({ page }) => {
    await page.goto('/yeu-cau-bao-gia?model=ABC-123')
    await expect(page.locator('#item-model-0')).toHaveValue('ABC-123')
    await page.getByRole('button', { name: '+ Thêm sản phẩm' }).click()
    await expect(page.locator('#item-model-1')).toBeVisible()
  })

  test('gửi BOQ: bắt buộc file, nhận file PDF', async ({ page }) => {
    await page.goto('/gui-boq')
    await page.fill('#name-boq', 'Khách BOQ')
    await page.fill('#phone-boq', '0912345678')
    await page.fill('#email-boq', 'boq@example.test')
    await page.setInputFiles('#files-boq', { name: 'boq.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n% e2e\n') })
    await page.check('input[name=consent]')
    await waitHuman(page)
    await page.click('button[type=submit]')
    await page.waitForURL(/\/cam-on\?ma=RFQ-/)
  })
})

test.describe('SEO', () => {
  test('robots.txt và sitemap.xml', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.status()).toBe(200)
    expect(await robots.text()).toContain('User-Agent: *')
    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.status()).toBe(200)
    const xml = await sitemap.text()
    expect(xml).toContain('/giai-phap')
    expect(xml).toContain('/lien-he')
  })

  test('URL cũ ?lang=en chuyển hướng 301 về trang chủ', async ({ request }) => {
    const res = await request.get('/?lang=en', { maxRedirects: 0 })
    expect(res.status()).toBe(301)
    expect(res.headers()['location']).toMatch(/\/$/)
  })

  test('trang chính trả về 200 và có breadcrumb schema', async ({ page }) => {
    for (const path of ['/', '/san-pham', '/giai-phap', '/du-an', '/tin-tuc', '/tai-lieu', '/gioi-thieu', '/nang-luc']) {
      const res = await page.goto(path)
      expect(res?.status(), path).toBe(200)
    }
    await page.goto('/giai-phap')
    expect(await page.locator('script[type="application/ld+json"]').allTextContents()).toEqual(expect.arrayContaining([expect.stringContaining('BreadcrumbList')]))
  })
})
