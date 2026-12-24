import { useCallback, useEffect, useState } from 'react'

export function formatMoneyDisplay(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return ''
  return n.toLocaleString('en-GB', { maximumFractionDigits: 0 })
}

export function parseMoneyDigits(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return 0
  const n = Number(digits)
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0
}

export function useMoneyInput(
  value: number,
  onChange: (n: number) => void,
): {
  displayValue: string
  onFocus: () => void
  onBlur: () => void
  onChange: (raw: string) => void
} {
  const [focused, setFocused] = useState(false)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    if (!focused) {
      setDraft(formatMoneyDisplay(value))
    }
  }, [value, focused])

  const onFocus = useCallback(() => {
    setDraft(value > 0 ? String(value) : '')
    setFocused(true)
  }, [value])

  const onBlur = useCallback(() => {
    const n = parseMoneyDigits(draft)
    onChange(n)
    setFocused(false)
    setDraft(formatMoneyDisplay(n))
  }, [draft, onChange])

  const onChangeInput = useCallback(
    (raw: string) => {
      const cleaned = raw.replace(/[^\d,]/g, '')
      setDraft(cleaned)
      const n = parseMoneyDigits(cleaned)
      onChange(n)
    },
    [onChange],
  )

  return {
    displayValue: focused ? draft : formatMoneyDisplay(value),
    onFocus,
    onBlur,
    onChange: onChangeInput,
  }
}