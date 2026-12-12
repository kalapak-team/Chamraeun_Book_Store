import { expect, test as base } from '@playwright/test'

const sameOriginServers = new Set(['http://127.0.0.1:3000', 'http://127.0.0.1:3001'])

export const test = base.extend({
  page: async ({ page }, use) => {
    const failures: string[] = []

    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning') {
        failures.push(`console.${message.type()}: ${message.text()}`)
      }
    })
    page.on('pageerror', (error) => failures.push(`pageerror: ${error.message}`))
    page.on('response', (response) => {
      if (
        response.status() >= 400 &&
        sameOriginServers.has(new URL(response.url()).origin)
      ) {
        failures.push(`HTTP ${response.status()}: ${response.url()}`)
      }
    })

    await use(page)

    expect(failures, failures.join('\n')).toEqual([])
  },
})

export { expect }
