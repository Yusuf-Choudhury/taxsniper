import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(root, '..', 'public', 'og-card.png')

const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="margin:0;width:1200px;height:630px;background:#f5f4f1;font-family:system-ui,sans-serif;">
  <div style="width:100%;height:100%;box-sizing:border-box;padding:56px 64px;border:1px solid #e6e4df;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(145deg,#ffffff 0%,#f5f4f1 55%,#eef0d8 100%);">
    <div style="display:flex;align-items:center;gap:16px;">
      <div style="width:56px;height:56px;border-radius:14px;background:#111110;color:#e4f222;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:22px;">Tˢ</div>
      <span style="font-size:22px;font-weight:600;color:#1a1918;letter-spacing:-0.03em;">TaxSniper</span>
    </div>
    <div>
      <h1 style="margin:0;font-size:64px;font-weight:600;color:#111110;letter-spacing:-0.045em;line-height:1.02;">Your tax, sniped.</h1>
      <p style="margin:20px 0 0;font-size:26px;color:#6b6a66;line-height:1.35;max-width:920px;">UK Self Assessment &amp; 60% Tax-Trap Calculator · GOV.UK Cited · Browser-Local</p>
    </div>
    <p style="margin:0;font-size:18px;color:#8a8984;">yusuf-choudhury.github.io/taxsniper</p>
  </div>
</body>
</html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html, { waitUntil: 'load' })
await page.screenshot({ path: out, type: 'png' })
await browser.close()
writeFileSync(out.replace('.png', '.source.html'), html)
console.log('Wrote', out)