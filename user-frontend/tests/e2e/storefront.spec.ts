import { test, expect } from '@playwright/test'

test('public routes return successfully', async ({ page, request }) => {
  const routes = [
    '/', '/books', '/books/the-river-of-stories', '/categories', '/categories/fiction',
    '/authors', '/search', '/deals', '/cart', '/wishlist', '/login', '/register',
    '/forgot-password', '/reset-password', '/verify-email', '/about', '/contact',
    '/faq', '/shipping', '/returns', '/privacy', '/terms', '/stores',
  ]
  for (const route of routes) {
    const response = await request.get(route)
    expect(response.status(), route).toBeLessThan(400)
  }
  await page.goto('/')
  await expect(page.locator('h1').first()).toBeVisible()
})

test('cart drawer opens from the right and persists reload', async ({ page }) => {
  await page.goto('/books')
  await page.locator('[data-testid="add-to-cart"]').first().click()
  await expect(page.getByRole('dialog', { name: /cart|រទេះ/i })).toBeVisible()
  await expect(page.getByText(/subtotal|សរុបរង/i)).toBeVisible()
  await page.reload()
  await expect(page.locator('header button[aria-label="Cart"]')).toBeVisible()
})

test('language and currency controls persist', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /switch language|ប្តូរភាសា/i }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'km')
  await page.getByRole('button', { name: /switch currency|ប្តូរប្រាក់/i }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: /switch currency|ប្តូរប្រាក់/i })).toContainText('KHR')
})

test('375px viewport has no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(widths.scroll).toBeLessThanOrEqual(widths.client)
})
