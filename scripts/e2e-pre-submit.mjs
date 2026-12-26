import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const artifacts = '/opt/cursor/artifacts'
fs.mkdirSync(artifacts, { recursive: true })

const errors = []

async function waitForPreview(url, timeoutMs = 45_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`preview not ready at ${url}`)
}

function previewServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      'npm',
      ['run', 'preview', '--', '--host', '127.0.0.1', '--port', '4173', '--bypass-lock'],
      {
        cwd: root,
        stdio: 'ignore',
      },
    )
    proc.on('error', reject)
    resolve(proc)
  })
}

const previewBase =
  process.env.VITE_BASE_PATH === '/taxsniper/' ? 'http://127.0.0.1:4173/taxsniper/' : 'http://127.0.0.1:4173/'

async function assertNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement
    return doc.scrollWidth > doc.clientWidth + 1
  })
  if (overflow) errors.push(`horizontal overflow at ${page.viewportSize()?.width}px`)
}

async function runFlow(page, label) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))

  await page.goto(previewBase, { waitUntil: 'networkidle' })
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: path.join(artifacts, `${label}-hero.png`), fullPage: false })

  await page.getByRole('button', { name: /Try £68k sample/i }).first().click()
  await page.waitForTimeout(600)
  await page.locator('#workbench').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: path.join(artifacts, `${label}-result.png`), fullPage: false })

  await page.locator('#export-handoff').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.getByRole('button', { name: /Copy scenario link/i }).click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: path.join(artifacts, `${label}-share.png`), fullPage: false })

  await page.getByRole('button', { name: /Download Accountant Pack/i }).click()
  await page.waitForTimeout(200)

  await page.locator('#pricing-waitlist').scrollIntoViewIfNeeded()
  await page.locator('#wl-email').fill('e2e-test@example.com')
  await page.getByRole('button', { name: /Join waitlist/i }).click()
  await page.waitForTimeout(800)
  await page.screenshot({ path: path.join(artifacts, `${label}-waitlist.png`), fullPage: false })
}

const proc = await previewServer()
await waitForPreview(previewBase)
const browser = await chromium.launch()

try {
  for (const [label, viewport] of [
    ['desktop-1440', { width: 1440, height: 900 }],
    ['mobile-390', { width: 390, height: 844 }],
  ]) {
    const ctx = await browser.newContext({ viewport })
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'])
    await ctx.route(/supabase\.co\/rest\//, (route) =>
      route.fulfill({ status: 201, contentType: 'application/json', body: '{}' }),
    )
    const page = await ctx.newPage()
    await runFlow(page, label)
    await ctx.close()
  }
} finally {
  await browser.close()
  proc.kill('SIGTERM')
}

if (errors.length) {
  console.error('E2E issues:\n', errors.join('\n'))
  process.exit(1)
}
console.log('E2E pre-submit flow OK')