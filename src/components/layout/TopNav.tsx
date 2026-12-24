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
    <header className="light-nav sticky top-0 z-50 no-print w-full max-w-[100vw] overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-5 lg:px-8 h-[3.5rem] sm:h-[3.75rem] flex items-center justify-between gap-2 sm:gap-4 min-w-0">
        <a href="#" className="flex items-center gap-2 min-w-0 shrink">
          <TaxSniperMark className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
          <span className="text-[14px] sm:text-[15px] font-medium tracking-tight text-ink whitespace-nowrap">
            TaxSniper
          </span>
        </a>
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-muted shrink-0">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="hover:text-ink transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            className="btn-secondary nav-check-position text-[13px] !py-2 whitespace-nowrap"
            onClick={onCheckPosition}
          >
            Check my position
          </button>
          <button
            type="button"
            className="btn-volt nav-cta text-[11px] sm:text-[13px] !py-2 !px-3 sm:!px-[1.15rem] whitespace-nowrap"
            onClick={onTrySample}
          >
            <span className="nav-cta-short">Live sample</span>
            <span className="nav-cta-long">Try live sample</span>
          </button>
        </div>
      </div>
    </header>
  )
}