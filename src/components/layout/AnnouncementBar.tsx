export function AnnouncementBar({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="announcement-bar w-full text-[12px] sm:text-[13px] py-2.5 px-4 text-center tracking-tight hover:bg-stone-soft transition-colors"
    >
      <span className="text-ink font-medium">UK 2025/26 &amp; 2026/27 HMRC Rules</span>
      <span className="mx-2">·</span>
      <span>Deterministic Engine</span>
      <span className="mx-2">·</span>
      <span>Zero LLM Tax Math</span>
      <span className="ml-1.5 font-medium text-ink">→</span>
    </button>
  )
}