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

await desktop.locator('#compare').scrollIntoViewIfNeeded()
await desktop.waitForTimeout(350)
await shot(desktop, 'desktop-comparison.png')

const workbench = desktop.locator('#workbench')
await workbench.scrollIntoViewIfNeeded()
await desktop.waitForFunction(() => {
  const el = document.getElementById('workbench')
  if (!el) return false
  return el.getBoundingClientRect().top < 120
})
await shot(desktop, 'desktop-workbench.png')

await desktop.getByRole('button', { name: 'Expense Classifier', exact: true }).click()
await desktop.getByRole('button', { name: 'Load realistic 8-row UK bank CSV' }).click()
await desktop.waitForTimeout(450)
await shot(desktop, 'desktop-csv-classifier.png')

await desktop.getByRole('button', { name: 'Overview & Actions', exact: true }).click()
await desktop.waitForTimeout(200)

await desktop.getByRole('button', { name: 'Accountant Pack', exact: true }).click()
await desktop.waitForTimeout(400)
await shot(desktop, 'desktop-accountant-pack.png')

await desktop.getByRole('button', { name: 'Evals & Safety', exact: true }).click()
await desktop.waitForTimeout(400)
await shot(desktop, 'desktop-evals-safety.png')

await desktop.goto(`${base}/#pricing`, { waitUntil: 'networkidle' })
await desktop.waitForTimeout(400)
await shot(desktop, 'desktop-pricing-waitlist.png')

await mobile.goto(base, { waitUntil: 'networkidle' })
await mobile.getByRole('button', { name: '£88k VAT Cliff', exact: true }).click()
await mobile.waitForTimeout(300)
await shot(mobile, 'mobile-hero-viewport.png')

await mobile.locator('#compare').scrollIntoViewIfNeeded()
await mobile.waitForTimeout(350)
await shot(mobile, 'mobile-comparison.png')

const workbenchMobile = mobile.locator('#workbench')
await workbenchMobile.scrollIntoViewIfNeeded()
await mobile.waitForTimeout(300)
await shot(mobile, 'mobile-workbench.png')

await mobile.goto(base, { waitUntil: 'networkidle' })
await mobile.locator('#pricing').scrollIntoViewIfNeeded()
await mobile.waitForTimeout(450)
await shot(mobile, 'mobile-pricing-waitlist.png')

await browser.close()

if (errors.length) {
  console.error('Console errors:', errors)
  process.exit(1)
}
console.log('Screenshots saved to docs/screenshots/')