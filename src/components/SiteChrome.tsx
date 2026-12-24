import type { ReactNode } from 'react'
import { CONTACT_EMAIL } from '../utils/format'

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 border-b hairline bg-surface/90 backdrop-blur-md no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2.5 text-ink no-underline">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent text-white text-xs font-semibold tracking-tight">
              TS
            </span>
            <span className="font-medium tracking-tight text-[15px]">TaxSniper</span>
          </a>
          <nav className="hidden sm:flex items-center gap-6 text-sm text-ink-muted">
            <a href="#check-position" className="hover:text-ink transition-colors">
              Check position
            </a>
            <a href="#architecture" className="hover:text-ink transition-colors">
              Architecture
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hover:text-ink transition-colors"
            >
              Contact
            </a>
          </nav>
        </div>
      </header>
      {children}
    </div>
  )
}

export function SectionShell({
  id,
  eyebrow,
  title,
  children,
  className = '',
}: {
  id?: string
  eyebrow?: string
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={`max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 ${className}`}>
      {(eyebrow || title) && (
        <div className="mb-8 max-w-2xl">
          {eyebrow ? (
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted">
              {eyebrow}
            </p>
          ) : null}
          {title ? (
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-ink-secondary leading-tight">
              {title}
            </h2>
          ) : null}
        </div>
      )}
      {children}
    </section>
  )
}