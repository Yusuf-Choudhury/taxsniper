# Launch drafts (approval-ready — not posted)

## Show HN

**Title:** Show HN: TaxSniper – Deterministic UK tax-efficiency checker with GOV.UK citations and zero LLM math

**Body:**

I built TaxSniper for UK people with employment + freelance/sole-trader income who want a cited checklist before year-end — not another tax chatbot.

- All Income Tax, Class 4 NIC, student loan, VAT threshold, and MTD signals are computed in a deterministic TypeScript engine with versioned 2025/26 and 2026/27 GOV.UK config.
- Small models only classify expenses and explain concepts; they fall back to rules without an API key and abstain on mixed-use/offshore/evasion prompts.
- 175 HMRC Vitest checks + safety cases, 100% citation integrity on config rules.
- Static site on GitHub Pages (£0): https://yusuf-choudhury.github.io/taxsniper/

Founding tiers are waitlist-only (no checkout). Feedback welcome — especially from accountants on the Accountant Pack export.

---

## r/UKPersonalFinance

**Title:** [Tool] Deterministic UK tax threshold checker with GOV.UK sources (not tax advice)

**Body:**

Sharing a free tool I’ve been building for side-income / sole-trader scenarios: https://yusuf-choudhury.github.io/taxsniper/

It estimates Income Tax, NIC, student loans, VAT registration proximity, and MTD ITSA timing from your inputs. Every threshold links to GOV.UK. It explicitly does **not** replace an accountant — it’s an estimate/checklist.

No data leaves your browser on the public demo. Happy to take harsh feedback on edge cases.

---

## r/freelanceUK

Same as UKPersonalFinance post; emphasise **Expense Classifier** abstention on home office / mixed travel and printable **Accountant Pack**.

---

## LinkedIn / X

Shipped TaxSniper for ForgeHacks — a deterministic UK tax-efficiency workbench for employment + freelance income.

✅ GOV.UK-cited 2025/26 & 2026/27 engine  
✅ 175 HMRC checks + safety red-team suite  
✅ £0 GitHub Pages demo — no server-side financial data  

Try the live sample (£56k persona): https://yusuf-choudhury.github.io/taxsniper/

Founding annual check waitlist open (no Stripe on demo). DMs open for accountant practice pilots.