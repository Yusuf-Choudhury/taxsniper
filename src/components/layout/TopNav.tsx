import { TaxSniperMark } from '../brand/TaxSniperMark'

interface TopNavProps {
  onTrySample: () => void
  onCheckPosition: () => void
}

const links = [
  { href: '#workbench', label: 'Workbench' },
  { href: '#workbench', label: 'Accountant Pack' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#pricing', label: 'Pricing' },
]

export function TopNav({ onTrySample, onCheckPosition }: TopNavProps) {
  return (
    <header className="light-nav sticky top-0 z-50 no-print">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 h-[3.75rem] flex items-center justify-between gap-4">
        <a href="#" className="flex items-center gap-2.5 shrink-0">
          <TaxSniperMark className="h-8 w-8" />
          <span className="text-[15px] font-medium tracking-tight text-ink">TaxSniper</span>
        </a>
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-muted">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="hover:text-ink transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          <button type="button" className="btn-secondary hidden sm:inline-flex text-[13px] !py-2" onClick={onCheckPosition}>
            Check my position
          </button>
          <button type="button" className="btn-volt text-[13px] !py-2" onClick={onTrySample}>
            Try live sample
          </button>
        </div>
      </div>
    </header>
  )
}