import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const base = process.env.SCREENSHOT_BASE ?? 'http://127.0.0.1:4173'
const outDir = new URL('../docs/screenshots', import.meta.url).pathname

await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()
const desktop = await browser.newPage()
const mobile = await browser.newPage()

await desktop.setViewportSize({ width: 1440, height: 900 })
await mobile.setViewportSize({ width: 390, height: 844 })

const errors = []
desktop.on('pageerror', (e) => errors.push(String(e)))
mobile.on('pageerror', (e) => errors.push(String(e)))

async function assertNoOverflow(page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement
    return doc.scrollWidth > doc.clientWidth + 1
  })
  if (overflow) throw new Error('Horizontal overflow detected')
}

async function shot(page, file) {
  await assertNoOverflow(page)
  await page.screenshot({
    path: path.join(outDir, file),
    fullPage: false,
    type: 'png',
  })
}

await desktop.goto(base, { waitUntil: 'networkidle' })
await desktop.getByRole('button', { name: '£108k 60% Taper', exact: true }).click()
await desktop.waitForTimeout(300)
await shot(desktop, 'desktop-hero-viewport.png')

await desktop.getByRole('button', { name: '£108k 60% Trap', exact: true }).click()
const workbench = desktop.locator('#workbench')
await workbench.scrollIntoViewIfNeeded()
await desktop.waitForTimeout(350)
const pensionSlider = desktop.locator('input[type="range"]').first()
await pensionSlider.evaluate((el) => {
  el.value = '12000'
  el.dispatchEvent(new Event('input', { bubbles: true }))
})
await desktop.waitForTimeout(400)
await shot(desktop, 'desktop-workbench.png')

await desktop.getByRole('button', { name: 'Try 8-row sample', exact: true }).click()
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
await mobile.getByRole('button', { name: '£88k VAT Cliff', exact: true }).click()
await mobile.waitForTimeout(300)
await shot(mobile, 'mobile-hero-viewport.png')

await browser.close()

if (errors.length) {
  console.error('Console errors:', errors)
  process.exit(1)
}
console.log('Screenshots saved to docs/screenshots/')