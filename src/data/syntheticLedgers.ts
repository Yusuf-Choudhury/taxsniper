/** Labelled sample CSV fixtures — synthetic UK online-earner data only. */

export const SAMPLE_STRIPE_CSV = `Created (UTC),Description,Type,Gross,Fee,Net
2025-04-12,Client invoice #1042,charge,2400.00,48.00,2352.00
2025-04-12,Stripe fee,charge,-48.00,0.00,-48.00
2025-05-03,UGC retainer BrandCo,charge,3200.00,64.00,3136.00
2025-06-18,Refund partial deliverable,refund,-450.00,0.00,-450.00
`

export const SAMPLE_SHOPIFY_CSV = `Date,Order Name,Gross Sales,Fees,Refunds
2025-01-08,#UK-1042,4200.00,126.00,0.00
2025-02-14,#UK-1099,5800.00,174.00,0.00
2025-03-21,#UK-1188,6100.00,183.00,120.00
`

export const SAMPLE_BANK_LEDGER_CSV = `Date,Description,Amount
2025-07-01,Stripe payout,4200.00
2025-07-02,Adobe Creative Cloud,54.00
2025-07-03,Packaging supplies,320.00
`