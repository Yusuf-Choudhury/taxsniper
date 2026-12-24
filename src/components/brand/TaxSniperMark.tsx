export function TaxSniperMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#1A1918" />
      <path
        d="M9 21V11h5.2c2.3 0 3.7 1.1 3.7 2.9 0 1.2-.8 2.1-1.7 2.6 1.4.3 2.3 1.3 2.3 2.9 0 2-1.6 3.2-4.1 3.2H9zm3.2-7.2h2.3c1.1 0 1.7-.5 1.7-1.3s-.6-1.3-1.7-1.3H12v2.6zm0 5.4h2.7c1.2 0 1.9-.6 1.9-1.5 0-.9-.7-1.5-1.9-1.5H12v3z"
        fill="#F5F4F1"
      />
      <rect x="19" y="11" width="3" height="10" rx="0.5" fill="#E4F222" />
    </svg>
  )
}