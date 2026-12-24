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
        d="M6.5 9.25h14.5v2.9H16.9V22.75h-4.8V12.15H6.5V9.25z"
      />
      <path
        fill="#E4F222"
        d="M18.25 8.35c2.05 0 3.35 1.15 3.35 2.85 0 1.85-1.45 2.75-3.55 2.75h-.75v1.85h-1.85V8.35h3.8zm-.25 1.45h-1.35v1.85h1.35c1 0 1.5-.42 1.5-.93 0-.52-.5-.92-1.5-.92z"
      />
    </svg>
  )
}