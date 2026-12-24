import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const base = process.env.SCREENSHOT_BASE ?? 'http://127.0.0.1:4173'
const outDir = '/workspace/docs/screenshots'

await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } })

async function runSample(page, prefix) {
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(base, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Try the sample' }).click()
  await page.waitForSelector('#results', { timeout: 10000 })
  await page.screenshot({
    path: join(outDir, `${prefix}-hero-results.png`),
    fullPage: true,
    type: 'png',
  })
  await page.locator('#results').scrollIntoViewIfNeeded()
  await page.screenshot({
    path: join(outDir, `${prefix}-actions-citations.png`),
    type: 'png',
  })
  await page.locator('#accountant-pack').scrollIntoViewIfNeeded()
  await page.screenshot({
    path: join(outDir, `${prefix}-accountant-pack.png`),
    type: 'png',
  })
  return errors
}

const desktopErrors = await runSample(desktop, 'desktop')
const mobileErrors = await runSample(mobile, 'mobile')

await browser.close()

if (desktopErrors.length || mobileErrors.length) {
  console.error('Console errors:', [...desktopErrors, ...mobileErrors])
  process.exit(1)
}
console.log('Screenshots saved to docs/screenshots/')