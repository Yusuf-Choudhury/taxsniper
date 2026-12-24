type TaxSniperMarkProps = {
  className?: string
  title?: string
}

/** Tˢ monogram — obsidian badge, white T, volt superscript s. Optimised for 16–32px. */
export function TaxSniperMark({ className = '', title = 'TaxSniper' }: TaxSniperMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill="#1A1918" />
      <path
        fill="#FFFFFF"
        d="M8 9.25h16v2.85H18.35V22.5h-4.7V12.1H8V9.25z"
      />
      <path
        fill="#E4F222"
        d="M19.85 9.6c1.45 0 2.35.82 2.35 2.05 0 1.35-1.05 2.05-2.85 2.05h-.55v1.35h-1.45v-5.45h2.5zm-.15 1.15h-.95v1.35h.95c.72 0 1.12-.32 1.12-.68 0-.36-.4-.67-1.12-.67z"
      />
    </svg>
  )
}