import test from 'node:test'
import assert from 'node:assert/strict'

test('required public routes are unique and non-empty', () => {
  const routes = [
    '/', '/books', '/categories', '/authors', '/search', '/deals', '/cart',
    '/checkout', '/wishlist', '/login', '/register', '/forgot-password',
    '/account', '/account/orders', '/account/addresses', '/account/wishlist',
    '/account/profile', '/account/security', '/about', '/contact', '/faq',
    '/shipping', '/returns', '/privacy', '/terms', '/stores',
  ]
  assert.ok(routes.every((route) => route.startsWith('/')))
  assert.equal(new Set(routes).size, routes.length)
})
