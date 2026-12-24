export function AnnouncementBar({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full border-b border-obsidian-border bg-[#0E1412] text-[12px] sm:text-[13px] text-[#B4C4BC] py-2.5 px-4 hover:bg-[#101816] transition-colors text-center tracking-tight"
    >
      <span className="font-medium text-[#E8F0EC]">UK 2025/26 &amp; 2026/27 HMRC Rules</span>
      <span className="text-[#6F8278] mx-2">·</span>
      <span>Deterministic Engine</span>
      <span className="text-[#6F8278] mx-2">·</span>
      <span>Zero LLM Tax Math</span>
      <span className="text-volt ml-2 font-semibold">→</span>
    </button>
  )
}