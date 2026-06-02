import { spawn } from 'node:child_process'
import { mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')
const APP_DIR = path.join(ROOT, 'employee-portal-ai')
const RAW_DIR = path.join(ROOT, 'demo-video/raw')
const PORT = 4173
const BASE = `http://127.0.0.1:${PORT}`

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i += 1) {
    try {
      const response = await fetch(BASE)
      if (response.ok) return
    } catch {
      // retry
    }
    await wait(500)
  }
  throw new Error(`Preview server did not start on ${BASE}`)
}

function startPreviewServer() {
  return spawn('npm', ['run', 'preview', '--', '--port', String(PORT), '--host', '127.0.0.1'], {
    cwd: APP_DIR,
    stdio: 'pipe',
  })
}

async function main() {
  await mkdir(RAW_DIR, { recursive: true })

  const preview = startPreviewServer()
  preview.stderr?.on('data', () => {})
  preview.stdout?.on('data', () => {})

  try {
    await waitForServer()

    const browser = await chromium.launch({ headless: true })
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: RAW_DIR, size: { width: 1280, height: 720 } },
      deviceScaleFactor: 1,
    })
    const page = await context.newPage()

    await page.goto(BASE, { waitUntil: 'networkidle' })
    await wait(7000)

    // Home dashboard
    await page.evaluate(() => window.scrollBy({ top: 420, behavior: 'smooth' }))
    await wait(6000)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
    await wait(6000)

    // My Coverage
    await page.locator('nav.bottom-nav a.bottom-nav-link', { hasText: 'Coverage' }).click()
    await page.waitForURL('**/coverage')
    await wait(8000)
    await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'smooth' }))
    await wait(6000)

    // Claims
    await page.locator('nav.bottom-nav a.bottom-nav-link', { hasText: 'Claims' }).click()
    await page.waitForURL('**/claims')
    await wait(9000)

    // Services
    await page.locator('nav.bottom-nav a.bottom-nav-link', { hasText: 'Services' }).click()
    await page.waitForURL('**/services')
    await wait(8000)

    // Top-Up Flexi
    await page.locator('nav.bottom-nav a.bottom-nav-link', { hasText: 'Top-Up' }).click()
    await page.waitForURL('**/top-up')
    await wait(8000)

    // AI Assistant (bottom nav)
    await page.locator('#bottom-nav-assistant-anchor').click()
    await wait(2000)

    const chatInput = page.locator('#benefits-assistant-panel .chat-input-form input')
    await chatInput.fill('Show me my current plan and benefits')
    await page.locator('#benefits-assistant-panel .chat-input-form button[type="submit"]').click()
    await wait(11000)

    await page.locator('#benefits-assistant-panel .pq-toggle').click()
    await wait(5000)

    // Close chat before header actions
    await page.locator('#benefits-assistant-panel .chat-close').click()
    await wait(1000)

    // French UI toggle
    await page.locator('.lang-switcher button', { hasText: 'FR' }).click()
    await wait(6000)
    await page.locator('.lang-switcher button', { hasText: 'EN' }).click()
    await wait(5000)

    // Return home
    await page.locator('nav.bottom-nav a.bottom-nav-link', { hasText: 'Home' }).click()
    await wait(10000)

    const video = page.video()
    await context.close()
    await browser.close()

    if (!video) throw new Error('Playwright did not capture video')

    const savedPath = await video.path()
    const targetPath = path.join(RAW_DIR, 'portal-walkthrough.webm')
    const { rename } = await import('node:fs/promises')
    await rename(savedPath, targetPath)

    const files = await readdir(RAW_DIR)
    for (const file of files) {
      if (file.endsWith('.webm') && file !== 'portal-walkthrough.webm') {
        await import('node:fs/promises').then(({ unlink }) =>
          unlink(path.join(RAW_DIR, file)).catch(() => {}),
        )
      }
    }

    console.log(`Recording saved: ${targetPath}`)
  } finally {
    preview.kill('SIGTERM')
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
