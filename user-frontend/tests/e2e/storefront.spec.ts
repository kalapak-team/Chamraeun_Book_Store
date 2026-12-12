import { test, expect } from './fixtures'

test('public routes return successfully', async ({ page, request }) => {
  const routes = [
    '/', '/books', '/books/the-river-of-stories', '/categories', '/categories/fiction',
    '/authors', '/authors/sophea-vann', '/search', '/deals', '/cart', '/wishlist', '/login', '/register',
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
  const itemTitle = (await page.locator('article.group h3').first().innerText()).trim()
  await page.locator('[data-testid="add-to-cart"]').first().click()
  const cartDialog = page.getByRole('dialog', { name: /cart|រទេះ/i })
  await expect(cartDialog).toBeVisible()
  await expect(cartDialog.getByText(itemTitle, { exact: true })).toBeVisible()
  await expect(cartDialog.getByText(/subtotal|សរុបរង/i)).toBeVisible()
  await expect(cartDialog.getByText(/^\$\d/).first()).toBeVisible()
  await expect(cartDialog.getByText(/^៛\d/).first()).toBeVisible()
  await expect(cartDialog.getByText(/free delivery|ដឹកជញ្ជូនឥតគិតថ្លៃ/i)).toBeVisible()
  await page.reload()
  await page.locator('header').getByRole('button', { name: /cart|រទេះ/i }).last().click()
  const restoredCart = page.getByRole('dialog', { name: /cart|រទេះ/i })
  await expect(restoredCart).toBeVisible()
  await expect(restoredCart.getByText(itemTitle, { exact: true })).toBeVisible()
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

test('[development only] local customer demo account can sign in', async ({ page }) => {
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

test('[development only] local admin demo account can sign in to the admin app', async ({ page }) => {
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
    overflowingElements: Array.from(document.body.querySelectorAll('*'))
      .map((element) => {
        const bounds = element.getBoundingClientRect()
        return {
          tag: element.tagName,
          id: element.id,
          className: typeof element.className === 'string' ? element.className : '',
          left: Math.round(bounds.left),
          right: Math.round(bounds.right),
          width: Math.round(bounds.width),
        }
      })
      .filter((element) => element.right > document.documentElement.clientWidth + 1),
  }))
  expect(widths.scroll, JSON.stringify(widths.overflowingElements)).toBeLessThanOrEqual(widths.client)
})

test('[development only] styleguide dialogs, drawer, and Khmer typography work', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/styleguide')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('h1')).toHaveText('Design system')

  await page.getByRole('button', { name: 'Open dialog' }).click()
  await expect(page.getByRole('dialog', { name: 'Preview dialog' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Preview dialog' })).toBeHidden()

  await page.getByRole('button', { name: 'Open drawer' }).click()
  const drawer = page.getByRole('dialog', { name: 'Quick menu' })
  await expect(drawer).toBeVisible()
  const drawerBox = await drawer.boundingBox()
  const viewport = page.viewportSize()
  expect(drawerBox).not.toBeNull()
  expect(viewport).not.toBeNull()
  if (!drawerBox || !viewport) throw new Error('Drawer or viewport bounds are unavailable')
  expect(Math.abs(drawerBox.x + drawerBox.width - viewport.width)).toBeLessThanOrEqual(1)
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: /switch language|ប្តូរភាសា/i }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'km')
  await expect(page.locator('h1')).toHaveText('ប្រព័ន្ធរចនា')
  const typography = await page.locator('h1').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      letterSpacing: style.letterSpacing,
      lineHeight: Number.parseFloat(style.lineHeight),
      fontSize: Number.parseFloat(style.fontSize),
    }
  })
  expect(['normal', '0px']).toContain(typography.letterSpacing)
  expect(typography.lineHeight / typography.fontSize).toBeGreaterThanOrEqual(1.5)

  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(widths.scroll).toBeLessThanOrEqual(widths.client)
})

test('[preview only] development styleguide is not available in production', async ({ request }) => {
  const response = await request.get('/styleguide')
  expect(response.status()).toBe(404)
})
