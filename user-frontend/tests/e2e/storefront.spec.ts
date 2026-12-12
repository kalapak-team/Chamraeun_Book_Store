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

test('local customer demo account can sign in', async ({ page }) => {
  await page.goto('/login')
  await page.waitForLoadState('networkidle')
  const form = page.getByRole('main').locator('form')
  await form.getByLabel(/email|អ៊ីមែល/i).fill('customer@chamraeun.test')
  await form.getByLabel(/password|ពាក្យសម្ងាត់/i).fill('Customer123!')
  await form.getByRole('button', { name: /login|ចូលគណនី/i }).click()
  await expect(page).toHaveURL(/\/account$/)
})

test('invalid customer credentials are rejected', async ({ page }) => {
  await page.goto('/login')
  await page.waitForLoadState('networkidle')
  const form = page.getByRole('main').locator('form')
  await form.getByLabel(/email|អ៊ីមែល/i).fill('customer@chamraeun.test')
  await form.getByLabel(/password|ពាក្យសម្ងាត់/i).fill('not-the-password')
  await form.getByRole('button', { name: /login|ចូលគណនី/i }).click()
  await expect(form.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('local admin demo account can sign in to the admin app', async ({ page }) => {
  await page.goto('http://127.0.0.1:3001/login')
  await page.getByLabel(/email|អ៊ីមែល/i).fill('admin@chamraeun.test')
  await page.getByLabel(/password|ពាក្យសម្ងាត់/i).fill('Admin123!')
  await page.getByRole('button', { name: /sign in|ចូលគណនី/i }).click()
  await expect(page).toHaveURL('http://127.0.0.1:3001/')
  await expect(page.getByText(/signed in as demo admin|បានចូលជា admin សាកល្បង/i)).toBeVisible()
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
