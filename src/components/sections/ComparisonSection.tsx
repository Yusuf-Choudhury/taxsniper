type Row = {
  label: string
  spreadsheets: string
  bookkeeping: string
  taxsniper: string
}

const rows: Row[] = [
  {
    label: 'Deterministic GOV.UK math (0% hallucination)',
    spreadsheets: 'Manual / error-prone',
    bookkeeping: 'Ledger only',
    taxsniper: 'Cited engine',
  },
  {
    label: 'HMRC threshold traps (£50k / £90k VAT / £100k taper / MTD)',
    spreadsheets: 'Easy to miss',
    bookkeeping: 'Partial alerts',
    taxsniper: 'Live radar',
  },
  {
    label: 'Source-cited reliefs & missed-action checklist',
    spreadsheets: 'No sources',
    bookkeeping: 'Generic categories',
    taxsniper: 'GOV.UK chips',
  },
  {
    label: 'Accountant-ready evidence pack in 1 click',
    spreadsheets: 'DIY export',
    bookkeeping: 'Reports only',
    taxsniper: 'Print + share',
  },
  {
    label: 'Zero financial data stored on servers',
    spreadsheets: 'Local files',
    bookkeeping: 'Cloud ledger',
    taxsniper: 'Browser-local demo',
  },
]

function Cell({ value, highlight }: { value: string; highlight?: boolean }) {
  return (
    <td
      className={`px-3 sm:px-4 py-3 text-sm leading-snug align-top ${
        highlight ? 'text-ink-secondary font-medium bg-accent/10' : 'text-ink-muted'
      }`}
    >
      {value}
    </td>
  )
}

export function ComparisonSection() {
  return (
    <section id="compare" className="bg-white border-b border-border scroll-mt-14">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 py-12 lg:py-14">
        <p className="text-[11px] uppercase tracking-[0.14em] text-muted font-medium">
          Why TaxSniper
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-medium tracking-tight text-ink-deep display max-w-3xl">
          Why generic software and ChatGPT miss UK reliefs
        </h2>
        <p className="mt-3 text-sm text-muted max-w-2xl leading-relaxed">
          Spreadsheets guess. Bookkeeping tools record. TaxSniper flags{' '}
          <span className="text-ink-secondary font-medium">missed reliefs with HMRC sources</span>{' '}
          — before deadlines bite.
        </p>

        <div className="mt-8 overflow-x-auto -mx-5 px-5 lg:mx-0 lg:px-0">
          <table className="w-full min-w-[640px] border border-border rounded-2xl overflow-hidden bg-canvas text-left">
            <thead className="bg-surface-muted text-[11px] uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-3 sm:px-4 py-3 font-semibold w-[34%]">Capability</th>
                <th className="px-3 sm:px-4 py-3 font-semibold">Spreadsheets & ChatGPT</th>
                <th className="px-3 sm:px-4 py-3 font-semibold">Generic Bookkeeping</th>
                <th className="px-3 sm:px-4 py-3 font-semibold text-ink-secondary">TaxSniper</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-border">
                  <th
                    scope="row"
                    className="px-3 sm:px-4 py-3 text-xs sm:text-sm font-semibold text-ink-secondary text-left align-top"
                  >
                    {row.label}
                  </th>
                  <Cell value={row.spreadsheets} />
                  <Cell value={row.bookkeeping} />
                  <Cell value={row.taxsniper} highlight />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}