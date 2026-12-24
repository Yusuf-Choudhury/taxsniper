# TaxSniper ForgeHacks demo script (≤ 2:45)

**Live URL:** https://yusuf-choudhury.github.io/taxsniper/

| Time | Beat | Action |
|------|------|--------|
| 0:00–0:20 | Hook | “UK side-income filers miss GOV.UK thresholds because chatbots invent tax math. TaxSniper is deterministic — every £ figure from a cited config.” |
| 0:20–0:45 | 1-click £56k sample | Navbar **Try live sample** → Position studio loads Side-Income Freelancer (£38k + £18k). Point at KPI strip + threshold radar. |
| 0:45–1:10 | HMRC radar | Scroll **Overview** — PA taper / higher-rate / VAT £90k / MTD bands; cite GOV.UK chips on actions. |
| 1:10–1:35 | Classifier abstention | **Expense Classifier** → home broadband flagged **Needs accountant**; open **Evals & Safety** → red-team **Holiday disguised as business travel** one-click → classifier tab updates. |
| 1:35–2:00 | Evals & Safety | Show **57/57** pass badge, **100% GOV.UK citation** badge, safety boundary rules (zero LLM tax math). |
| 2:00–2:20 | Share & pack | **Copy scenario link** + **Print / PDF Pack** — “Zero financial figures leave the browser; static GitHub Pages.” |
| 2:20–2:45 | Architecture close | **Architecture** tab + **#pricing** founding waitlist (no Stripe). Docker/K8s/CI for production path; not bookkeeping — evidence for accountants. |

**Backup if offline:** `npm run build && npm run preview` or `docker compose up` on port 8080.