/**
 * Ensures Node applies a large enough max HTTP header size for incoming requests
 * (e.g. many/large cookies + Authorization) so /api/* does not return 431.
 * Also sets NODE_OPTIONS so child processes spawned by Next inherit the same limit.
 */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const HEADER_BYTES = 8 * 1024 * 1024 // 8 MiB
const FLAG = `--max-http-header-size=${HEADER_BYTES}`

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const nextCli = path.join(__dirname, '..', 'node_modules', 'next', 'dist', 'bin', 'next')
const nextArgs = process.argv.slice(2)

const nodeOptions = [process.env.NODE_OPTIONS, FLAG].filter(Boolean).join(' ').trim()

const child = spawn(
  process.execPath,
  [FLAG, nextCli, ...nextArgs],
  {
    stdio: 'inherit',
    env: { ...process.env, NODE_OPTIONS: nodeOptions },
    shell: false
  }
)

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal)
  process.exit(code ?? 1)
})
