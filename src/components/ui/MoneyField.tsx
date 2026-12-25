import { useMoneyInput } from '../../hooks/useMoneyInput'

interface MoneyFieldProps {
  id?: string
  label?: string
  value: number
  onChange: (n: number) => void
  error?: string
  className?: string
  inputClassName?: string
  size?: 'md' | 'lg'
}

export function MoneyField({
  id,
  label,
  value,
  onChange,
  error,
  className = '',
  inputClassName = '',
  size = 'md',
}: MoneyFieldProps) {
  const money = useMoneyInput(value, onChange)
  const textSize = size === 'lg' ? 'text-2xl sm:text-3xl py-4' : 'text-sm py-2'

  return (
    <label className={`block min-w-0 ${className}`}>
      {label ? (
        <span className="text-[10px] font-medium uppercase tracking-wide text-ink-subtle">
          {label}
        </span>
      ) : null}
      <div
        className={`mt-1 flex items-center rounded-md border bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#E4F222]/40 ${
          error ? 'border-amber-500' : 'border-border'
        }`}
      >
        <span className="pl-2 sm:pl-3 text-xs sm:text-sm font-mono text-ink-muted">£</span>
        <input
          id={id}
          className={`w-full min-w-0 border-0 pr-2 sm:pr-3 font-mono tabular-nums bg-transparent focus:outline-none text-ink-secondary ${textSize} ${inputClassName}`}
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error && id ? `${id}-error` : undefined}
          value={money.displayValue}
          onFocus={money.onFocus}
          onBlur={money.onBlur}
          onChange={(e) => money.onChange(e.target.value)}
        />
      </div>
      {error ? (
        <p id={id ? `${id}-error` : undefined} className="mt-1 text-xs text-amber-pill font-medium">
          {error}
        </p>
      ) : null}
    </label>
  )
}