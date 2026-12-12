import { spawn } from 'node:child_process'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [app, command, ...args] = process.argv.slice(2)
const allowedApps = new Set(['user-frontend', 'admin-frontend'])
const allowedCommands = new Set(['dev', 'preview'])

if (!app || !allowedApps.has(app) || !command || !allowedCommands.has(command)) {
  console.error('Usage: node run-nuxt-guarded.mjs <frontend> <dev|preview> [...args]')
  process.exit(2)
}

const appDirectory = resolve(repositoryRoot, app)
const nuxtExecutable = resolve(appDirectory, 'node_modules', 'nuxt', 'bin', 'nuxt.mjs')
const server = spawn(process.execPath, [nuxtExecutable, command, ...args], {
  cwd: appDirectory,
  stdio: ['inherit', 'pipe', 'pipe'],
})
const forbiddenLog = /\[Vue warn\]|app-manifest|\bERROR\b/
let logViolation = false

console.log(`[server-log-guard] Started ${app} ${command} with PID ${server.pid}`)

const forwardAndCheck = (stream, destination) => {
  let tail = ''

  stream.on('data', (chunk) => {
    const text = chunk.toString()
    destination.write(text)
    const combined = tail + text

    if (!logViolation && forbiddenLog.test(combined)) {
      logViolation = true
      process.stderr.write('[server-log-guard] Rejected forbidden server log output.\n')
      server.kill()
    }

    tail = combined.slice(-128)
  })
}

forwardAndCheck(server.stdout, process.stdout)
forwardAndCheck(server.stderr, process.stderr)

process.on('SIGINT', () => server.kill('SIGINT'))
process.on('SIGTERM', () => server.kill('SIGTERM'))

server.on('error', (error) => {
  process.stderr.write(`[server-log-guard] Failed to start Nuxt: ${error.message}\n`)
  process.exitCode = 1
})
server.on('close', (code, signal) => {
  process.exitCode = logViolation ? 1 : (code ?? (signal ? 1 : 0))
})
