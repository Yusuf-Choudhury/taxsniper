import { useEffect, useState } from 'react'

let globalShow: ((msg: string) => void) | null = null

export function CopyToastHost() {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    globalShow = (msg: string) => {
      setMessage(msg)
      window.setTimeout(() => setMessage(null), 2600)
    }
    return () => {
      globalShow = null
    }
  }, [])

  if (!message) return null

  return (
    <div
      role="status"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] max-w-[min(92vw,24rem)] rounded-xl border border-border bg-ink text-white px-4 py-3 text-sm font-medium shadow-float no-print"
    >
      {message}
    </div>
  )
}

export async function copyWithToast(text: string, toast: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  globalShow?.(toast)
}