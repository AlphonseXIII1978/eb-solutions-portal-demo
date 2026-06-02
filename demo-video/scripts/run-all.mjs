import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')
const APP_DIR = path.join(ROOT, 'employee-portal-ai')
const DEMO_DIR = path.join(ROOT, 'demo-video')

const env = {
  ...process.env,
  PLAYWRIGHT_BROWSERS_PATH: path.join(DEMO_DIR, '.playwright-browsers'),
}

function run(command, args, cwd, label) {
  console.log(`\n==> ${label}`)
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', env })
  if (result.status !== 0) {
    throw new Error(`Failed: ${label}`)
  }
}

async function main() {
  run('npm', ['run', 'build'], APP_DIR, 'Build employee portal')
  run('node', ['scripts/record-demo.mjs'], DEMO_DIR, 'Record portal walkthrough')
  run('node', ['scripts/compose-demo.mjs'], DEMO_DIR, 'Compose and compress demo video')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
