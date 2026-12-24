import { TaxSniperMark } from '../brand/TaxSniperMark'

interface TopNavProps {
  onLaunchDemo: () => void
}

const links = [
  { href: '#workbench', label: 'Workbench' },
  { href: '#workbench', label: 'Accountant Pack' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#pricing', label: 'Pricing' },
]

export function TopNav({ onLaunchDemo }: TopNavProps) {
  return (
    <header className="glass-nav sticky top-0 z-50 no-print">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 h-14 flex items-center justify-between gap-6">
        <a href="#" className="flex items-center gap-2.5 shrink-0">
          <TaxSniperMark className="h-8 w-8" />
          <span className="text-[15px] font-semibold tracking-tight text-[#F4F6F5]">
            TaxSniper
          </span>
        </a>
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#A8B2AD]">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-white transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <button type="button" className="btn-volt shrink-0" onClick={onLaunchDemo}>
          Launch live demo →
        </button>
      </div>
    </header>
  )
}