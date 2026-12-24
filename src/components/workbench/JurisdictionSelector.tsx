import type { JurisdictionId } from '../../engine/jurisdictions/types'
import {
  DEFAULT_JURISDICTION_ID,
  getComingSoonJurisdictionPacks,
  getJurisdictionPack,
} from '../../engine/jurisdictions/registry'

export const JURISDICTION_WAITLIST_KEY = 'taxsniper-waitlist-jurisdiction'

interface JurisdictionSelectorProps {
  activeId?: JurisdictionId
}

export function JurisdictionSelector({
  activeId = DEFAULT_JURISDICTION_ID,
}: JurisdictionSelectorProps) {
  const live = getJurisdictionPack(activeId)
  const comingSoon = getComingSoonJurisdictionPacks()

  const notifyExpansion = (id: JurisdictionId) => {
    sessionStorage.setItem(JURISDICTION_WAITLIST_KEY, id)
    window.dispatchEvent(new CustomEvent('taxsniper:jurisdiction-waitlist', { detail: id }))
    const pricing = document.getElementById('pricing')
    pricing?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle w-full sm:w-auto">
        Jurisdiction
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-ink text-white px-3 py-1.5 text-[11px] font-semibold">
        <span aria-hidden>{live.flag}</span>
        {live.label} · Live
      </span>
      {comingSoon.map((pack) => (
        <button
          key={pack.id}
          type="button"
          onClick={() => notifyExpansion(pack.id)}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1.5 text-[10px] sm:text-[11px] font-semibold text-ink-secondary hover:border-volt hover:bg-volt/10 transition-colors"
        >
          <span aria-hidden>{pack.flag}</span>
          {pack.label} · Notify me
        </button>
      ))}
    </div>
  )
}