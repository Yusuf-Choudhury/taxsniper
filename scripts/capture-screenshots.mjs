import { chromium } from 'playwright'
import { mkdir, cp } from 'node:fs/promises'
import path from 'node:path'

const base = process.env.SCREENSHOT_BASE ?? 'http://127.0.0.1:4173'
const outDir = new URL('../docs/screenshots', import.meta.url).pathname
const artifacts = '/opt/cursor/artifacts'

await mkdir(outDir, { recursive: true })
await mkdir(artifacts, { recursive: true })

const browser = await chromium.launch()

async function newTrackedPage(viewport) {
  const ctx = await browser.newContext({ viewport })
  await ctx.route(/supabase\.co\/rest\//, (route) =>
    route.fulfill({ status: 201, contentType: 'application/json', body: '{}' }),
  )
  const page = await ctx.newPage()
  return { page, ctx }
}

const { page: desktop, ctx: desktopCtx } = await newTrackedPage({ width: 1440, height: 900 })
const { page: mobile, ctx: mobileCtx } = await newTrackedPage({ width: 390, height: 844 })

const errors = []
for (const page of [desktop, mobile]) {
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
}

async function assertNoOverflow(page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement
    return doc.scrollWidth > doc.clientWidth + 1
  })
  if (overflow) throw new Error('Horizontal overflow detected')
}

async function shot(page, file) {
  await assertNoOverflow(page)
  const filePath = path.join(outDir, file)
  await page.screenshot({
    path: filePath,
    fullPage: false,
    type: 'png',
  })
  await cp(filePath, path.join(artifacts, file))
}

await desktop.goto(base, { waitUntil: 'networkidle' })
await desktop.getByRole('button', { name: /£112k VAT \+ Taper/i }).click()
await desktop.waitForTimeout(300)
await shot(desktop, 'desktop-hero-viewport.png')

await desktop.getByRole('button', { name: /Shopify \/ TikTok/i }).click()
const workbench = desktop.locator('#workbench')
await workbench.scrollIntoViewIfNeeded()
await desktop.waitForTimeout(350)
await desktop.getByRole('button', { name: 'Shopify sample', exact: true }).click()
await desktop.waitForTimeout(300)
await desktop.getByRole('button', { name: 'See my result →' }).click()
await desktop.waitForTimeout(500)
await shot(desktop, 'desktop-workbench.png')
await desktop.waitForTimeout(400)
await desktop.locator('#csv-classifier-inline').scrollIntoViewIfNeeded()
await shot(desktop, 'desktop-csv-classifier.png')

await desktop.getByRole('button', { name: /Under the hood:/ }).click()
await desktop.waitForTimeout(450)
await shot(desktop, 'desktop-evals-safety.png')
await desktop.getByRole('button', { name: 'Close', exact: true }).click()

await desktop.goto(`${base}/#pricing`, { waitUntil: 'networkidle' })
await desktop.waitForTimeout(400)
await shot(desktop, 'desktop-pricing-waitlist.png')

await mobile.goto(base, { waitUntil: 'networkidle' })
await mobile.getByRole('button', { name: /Creator £68k/i }).click()
await mobile.waitForTimeout(300)
await shot(mobile, 'mobile-hero-viewport.png')

await mobile.getByRole('button', { name: 'Try £68k sample', exact: false }).first().click()
await mobile.waitForTimeout(600)
await shot(mobile, 'mobile-workbench.png')

await desktopCtx.close()
await mobileCtx.close()
await browser.close()

if (errors.length) {
  console.error('Console errors:', errors)
  process.exit(1)
}
console.log('Screenshots saved to docs/screenshots/ and /opt/cursor/artifacts/')