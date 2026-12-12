import { spawn } from 'node:child_process'

const routes = [
  '/', '/books', '/books/the-river-of-stories', '/categories', '/categories/fiction',
  '/authors', '/authors/sophea-vann', '/search', '/deals', '/cart', '/wishlist', '/login', '/register',
  '/forgot-password', '/reset-password', '/verify-email', '/about', '/contact',
  '/faq', '/shipping', '/returns', '/privacy', '/terms', '/stores',
]

const server = spawn(process.execPath, ['.output/server/index.mjs'], {
  stdio: 'pipe',
  env: { ...process.env, HOST: '127.0.0.1', PORT: '3100' },
})

const waitForServer = async () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch('http://127.0.0.1:3100/')
      if (response.status < 500) return
    } catch {
      // The preview server may not be ready yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error('Preview server did not start')
}

try {
  await waitForServer()
  const failures = []
  for (const route of routes) {
    const response = await fetch(`http://127.0.0.1:3100${route}`)
    if (response.status >= 400) failures.push(`${route} -> ${response.status}`)
    else console.log(`200 ${route}`)
  }
  if (failures.length) throw new Error(`Dead links:\n${failures.join('\n')}`)
  console.log(`check:links passed: ${routes.length} routes, zero 404s`)
} finally {
  server.kill()
}
