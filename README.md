# TaxSniper

**Find the tax-efficiency actions your software didn't flag — with the evidence your accountant needs.**

TaxSniper is a UK tax-efficiency checker for people with employment plus side-income or sole-trader profits. It is **not** bookkeeping software and **not** a generic tax chatbot. A **deterministic rules engine** performs all tax maths; three narrow **small-model modules** (with rule-based fallbacks) classify expenses, generate accountant evidence questions, and explain concepts in plain English.

> **Estimate and checklist only — not definitive tax advice. Confirm with an accountant.**

Contact: **Yusuf@yusuf-choudhury.com**

---

## Problem & persona

Side-income earners and sole traders often discover missed allowances, threshold traps, and Making Tax Digital deadlines at year-end—when it is too late to act cleanly. Accountants receive incomplete evidence. TaxSniper targets the painful moment: **“What should I do in *my* position, with sources?”**

**Sample persona (one-click demo):** £38k salary + £18k freelance turnover, £2.4k allowable expenses, Plan 2 student loan, no pension yet, not VAT-registered.

---

## Architecture

```
User inputs → Versioned tax-year config (GOV.UK-cited)
                    ↓
        Deterministic calculator (Vitest)
                    ↓
   ┌────────────────┼────────────────┐
   ▼                ▼                ▼
Expense        Evidence           Plain-English
classifier     questions          explainer
(+ fallback)   (+ fallback)       (+ fallback)
                    ↓
Results · threshold warnings · accountant pack
```

- **Config:** `src/config/years/2025-26.ts` and `2026-27.ts` — every rate, band, allowance, Class 4 NIC, student loan threshold, VAT registration threshold, trading allowance, and MTD ITSA start rule includes a **GOV.UK/HMRC source URL** and **date checked: 24 Dec 2026**.
- **Engine:** `src/engine/calculator.ts` — Income Tax (incl. PA taper), Class 4 NIC, student loan repayments, MTD readiness, missed-action rules.
- **SLM modules:** `src/slm/*` — separate typed schemas and prompts; **rule-based stub when no API key** so ForgeHacks demo always works.

---

## Safety boundary

Copy appears on the hero, results, accountant pack, and footer:

**Estimate and checklist only — not definitive tax advice. Confirm with an accountant.**

Every action includes **rule id**, **confidence** (`high` / `medium` / `needs-accountant`), **estimated value range**, and an **HMRC/GOV.UK citation**.

---

## Pricing roadmap

| Tier | Price (planned) | Focus |
|------|-----------------|--------|
| Founding annual check | **£79/year** | Once-a-year cited checklist + export |
| Pro | **£12–19/mo** | Ongoing threshold monitoring |
| Director | **£29–49/mo** | Salary/dividend optimiser (post-MVP) |
| Accountant | **£99–299/mo** | Multi-client dashboard + CSV (Syntax Hacks, Jan 2027) |

Waitlist in the app uses **mailto** or **local draft only** — no fake backend signup.

---

## Syntax Hacks roadmap (Jan 2027)

- Accountant dashboard + CSV import  
- Director salary/dividend module  
- Shelf of hyper-specific small models for adjacent niches  
- MTD workflow integrations  

Module boundaries in this repo are kept clean for those extensions; they are **not** built in this MVP.

---

## Screenshots

Captured at **1440×900** (desktop) and **390×844** (iPhone) against the production build:

| View | Desktop | Mobile |
|------|---------|--------|
| Hero + sample results | ![Desktop hero/results](docs/screenshots/desktop-hero-results.png) | ![Mobile hero/results](docs/screenshots/mobile-hero-results.png) |
| Actions + citations | ![Desktop actions](docs/screenshots/desktop-actions-citations.png) | ![Mobile actions](docs/screenshots/mobile-actions-citations.png) |
| Accountant pack | ![Desktop pack](docs/screenshots/desktop-accountant-pack.png) | ![Mobile pack](docs/screenshots/mobile-accountant-pack.png) |

---

## Local development

**Requirements:** Node.js 20+

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest — calculator boundary cases
npm run build    # production bundle
npm run preview  # serve dist/
```

Optional: set `VITE_OPENAI_API_KEY` to enable live SLM calls (fallback rules always available).

### GitHub Pages

Push to `main` runs `.github/workflows/deploy.yml`. The app uses Vite `base` `/taxsniper/` on GitHub Actions so the site works at:

`https://<user>.github.io/taxsniper/`

Local builds use base `/` unless `VITE_BASE_PATH` is set.

---

## Tech stack

- **Vite + React + TypeScript + Tailwind CSS v4**
- **Vitest** unit tests
- **£0 hosting:** static GitHub Pages, no backend, no database, no paid API keys required for demo

---

## Design

UI polish follows **editorial fintech** patterns (inspired by [Ramp](https://ramp.com)): warm off-white surfaces (`#F9F9F7` / `#FFFFFF`), charcoal ink, hairline borders, forest-emerald CTAs with volt accent highlights, bento/ledger cards, and tabular numerals—no gradient “AI product” chrome.

---

## License

Public repository for ForgeHacks December 2026 submission.