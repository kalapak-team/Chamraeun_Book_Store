import { defineConfig, devices } from '@playwright/test'

type ServerMode = 'dev' | 'preview'

const serverCommand = (app: string, mode: ServerMode, port: number) =>
  `node ../scripts/run-nuxt-guarded.mjs ${app} ${mode} --host 127.0.0.1 --port ${port}`

export const createPlaywrightConfig = (mode: ServerMode) =>
  defineConfig({
    testDir: './tests/e2e',
    fullyParallel: false,
    retries: 0,
    reporter: 'line',
    use: {
      baseURL: 'http://127.0.0.1:3000',
      trace: 'retain-on-failure',
    },
    projects: [
      { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
      {
        name: 'mobile',
        use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
      },
    ],
    webServer: [
      {
        command: serverCommand('user-frontend', mode, 3000),
        url: 'http://127.0.0.1:3000',
        reuseExistingServer: false,
        timeout: 120_000,
      },
      {
        command: serverCommand('admin-frontend', mode, 3001),
        url: 'http://127.0.0.1:3001',
        reuseExistingServer: false,
        timeout: 120_000,
      },
    ],
  })
