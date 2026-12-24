export function TaxSniperMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <rect x="1" y="1" width="30" height="30" rx="8" stroke="#D4F35B" strokeWidth="1.5" />
      <path
        d="M9 21V11h5.2c2.3 0 3.7 1.1 3.7 2.9 0 1.2-.6 2.1-1.7 2.6 1.4.3 2.3 1.3 2.3 2.9 0 2-1.6 3.2-4.1 3.2H9zm3.2-6.8h1.8c.9 0 1.4-.4 1.4-1.1s-.5-1.1-1.4-1.1h-1.8v2.2zm0 4.8h2.1c1 0 1.5-.5 1.5-1.2 0-.7-.5-1.2-1.5-1.2h-2.1v2.4z"
        fill="#F4F6F5"
      />
      <path d="M20.5 11h2.8l2.2 6.2 2.2-6.2h2.8L25.6 21h-3.8L20.5 11z" fill="#D4F35B" />
    </svg>
  )
}