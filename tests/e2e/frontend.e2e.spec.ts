import { expect, test } from '@playwright/test'

test.describe('Website public', () => {
  test('trang chủ hiển thị tiêu đề và nút báo giá', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/SatiGroup/)
    await expect(page.locator('h1').first()).toContainText('Tích hợp hệ thống')
    await expect(page.getByRole('link', { name: 'Yêu cầu báo giá' }).first()).toBeVisible()
  })

  test('trang không tồn tại trả về giao diện 404 tiếng Việt', async ({ page }) => {
    const res = await page.goto('http://localhost:3000/khong-ton-tai')
    expect(res?.status()).toBe(404)
    await expect(page.getByText('Không tìm thấy trang')).toBeVisible()
  })
})
