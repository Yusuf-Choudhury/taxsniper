import type { ActivityFeedEntry } from '../../agent/activityFeed'

const PHASE_LABEL: Record<ActivityFeedEntry['phase'], string> = {
  normalise: 'Normalise',
  classify: 'Classify',
  audit: 'Audit',
  prepare: 'Prepare',
}

interface AgentActivityFeedProps {
  entries: ActivityFeedEntry[]
}

export function AgentActivityFeed({ entries }: AgentActivityFeedProps) {
  return (
    <div className="workbench-card p-4 sm:p-5" id="agent-activity-feed">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink-secondary">Agent execution feed</h3>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
          Live
        </span>
      </div>
      <ol className="mt-4 space-y-3">
        {entries.map((e) => (
          <li key={e.id} className="flex gap-3">
            <span className="font-mono text-[10px] text-ink-subtle tabular-nums shrink-0 pt-0.5 w-14">
              {e.at}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-ink-subtle bg-surface-muted px-1.5 py-0.5 rounded">
                  {PHASE_LABEL[e.phase]}
                </span>
                <a
                  href={`#${e.anchorId}`}
                  className="text-xs font-semibold text-ink-secondary hover:text-ink truncate"
                >
                  {e.title}
                </a>
              </div>
              <p className="mt-1 text-[11px] text-ink-muted leading-snug">{e.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}