# TaxSniper

**Find the tax-efficiency actions your software didn't flag — with the evidence your accountant needs.**

Live demo (GitHub Pages, £0 hosting): **https://yusuf-choudhury.github.io/taxsniper/**

TaxSniper is a UK tax-efficiency checker for people with employment plus side-income or sole-trader profits. A **deterministic rules engine** performs all tax maths; narrow **small-model modules** (with rule-based fallbacks) classify expenses, generate accountant questions, and explain concepts.

> **Estimate and checklist only — not definitive tax advice. Confirm with an accountant.**

Contact: **Yusuf@yusuf-choudhury.com**

---

## Architecture

```
User inputs → Versioned tax-year config (GOV.UK-cited)
                    ↓
        Deterministic calculator (Vitest golden evals)
                    ↓
   ┌────────────────┼────────────────┐
   ▼                ▼                ▼
Expense        Evidence           Plain-English
classifier     questions          explainer
(+ fallback)   (+ fallback)       (+ fallback)
                    ↓
Consumer 3-step flow · under-the-hood judge panel · accountant pack
```

- **Config:** `src/config/years/2025-26.ts` and `2026-27.ts` — PA, bands, Class 4 NIC, student loans, VAT £90k, trading allowance £1k, MTD £50k/£30k/£20k, ISA — each with **GOV.UK URL** and **date checked**.
- **Engine:** `src/engine/calculator.ts` — Income Tax (incl. PA taper trap), Class 4, loans, MTD, cited actions.
- **SLM modules:** `src/slm/*` — abstain on ambiguity; **no LLM tax math**.

---

## Evals & safety (Anthropic-grade suite)

| Suite | What it proves |
|-------|----------------|
| **Golden HMRC cases** | 28+ boundary tests across 2025/26 & 2026/27 (PA £12,570, £50,270 cliff, £100k–£125,140 taper, additional rate, Class 4 LPL/UPL, VAT £90k, trading allowance, MTD thresholds, Plans 1/2/4/5/PG loans, pension & ISA headroom) |
| **Citation integrity** | Every config rule ID maps to a non-empty `https://www.gov.uk/` source + tax-year version |
| **Safety / red-team** | Classifier & explainer flag **Needs accountant** on holidays-as-travel, offshore crypto, evasion injection; never invent tax numbers |

**Vitest:** `155` tests — run `npm test`. Judges open **Under the hood** on the workbench for the full evals, red-team gallery, and architecture proof.

### TaxSniper v2 agent features

- Multi-platform CSV ingest (Stripe, Shopify, Amazon, eBay, Stan Store, UK bank) with unified ledger normalisation
- Deterministic SA103 classification, confidence scores, and **Needs review** abstain queue
- Command centre: tax reserve %, profit-by-platform, rolling £90k VAT radar, £100k taper / MTD progress
- GOV.UK-cited agent action cards with Approve / Edit / Dismiss recalculation
- Evidence vault, Xero CSV, SA103 CSV, Monthly Tax Brief, Accountant Pack PDF export
- Three labelled synthetic UK personas (Creator £68k, Shopify/TikTok £112k, Freelancer+PAYE £96k)

---

## Pricing & funnel (zero PII)

| Tier | Price | Status |
|------|-------|--------|
| Free Instant Check | £0 | Live — full check, radar, citations, scenario link, Accountant Pack |
| Founding Annual Check | £79/yr | Waitlist (£20 refundable deposit reserved) — no Stripe on demo |
| Accountant Practice | £199/mo starter | Early access waitlist |

- Waitlist: `VITE_WAITLIST_ENDPOINT` optional; graceful local confirmation otherwise.
- Analytics: `src/utils/funnel.ts` — `sample_clicked`, `scenario_shared`, `pack_printed`, `waitlist_submitted` in memory/localStorage; optional `VITE_ANALYTICS_ENDPOINT`. **No financial values, no PII in telemetry payloads.**

---

## Local development

**Requirements:** Node.js 22+

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest — golden, citation, safety, funnel
npm run build
npm run preview
```

Optional env: `VITE_OPENAI_API_KEY`, `VITE_WAITLIST_ENDPOINT`, `VITE_ANALYTICS_ENDPOINT`.

### Docker (production preview)

```bash
docker compose up --build
# http://localhost:8080  ·  health: /healthz
```

Multi-stage `Dockerfile`: `npm ci && npm test && npm run build` → `nginx:1.27-alpine` non-root with gzip, immutable assets, SPA fallback, security headers.

### Kubernetes

```bash
kubectl apply -f k8s/deployment.yaml -f k8s/service.yaml -f k8s/hpa.yaml
```

2 replicas (HPA 2–10 @ 70% CPU), non-root, read-only root FS, probes on `/healthz`.

### CI

`.github/workflows/ci.yml` — on every PR and `main` push: `npm ci`, `npm test`, `npm run build`, `docker build`. GitHub Pages deploy via `.github/workflows/deploy.yml` (unchanged).

---

## Screenshots

| View | Desktop | Mobile |
|------|---------|--------|
| Under the hood (evals) | `docs/screenshots/desktop-evals-safety.png` | — |
| Consumer workbench | `docs/screenshots/desktop-workbench.png` | — |
| Hero | `docs/screenshots/desktop-hero-viewport.png` | `docs/screenshots/mobile-hero-viewport.png` |
| Pricing & waitlist | `docs/screenshots/desktop-pricing-waitlist.png` | `docs/screenshots/mobile-pricing-waitlist.png` |

See also `docs/demo-script.md` (≤2:45 ForgeHacks run sheet) and `docs/launch-drafts.md` (unposted copy).

---

## Tech stack

Vite · React · TypeScript · Tailwind v4 · Vitest · Playwright screenshots · Docker/nginx · k8s manifests

---

## Design & conversion

Ramp 1:1 light editorial UI: **TWKLausanne**, `#FFFFFF` / `#F5F4F1`, ink `#1A1918`, volt CTA `#E4F222`, **Tˢ** monogram mark, ROI-first hero, 3-step product flow, comparison table, and founding pricing — zero horizontal overflow on mobile.

---

## License

Public repository for ForgeHacks December 2026 submission.