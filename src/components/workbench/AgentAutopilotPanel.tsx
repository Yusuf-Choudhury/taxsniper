import { AUTOPILOT_RULES, type AutopilotSettings } from '../../agent/autopilot'

interface AgentAutopilotPanelProps {
  settings: AutopilotSettings
  onChange: (next: AutopilotSettings) => void
}

export function AgentAutopilotPanel({ settings, onChange }: AgentAutopilotPanelProps) {
  return (
    <div className="workbench-card p-4 sm:p-5" id="agent-autopilot">
      <h3 className="text-sm font-semibold text-ink-secondary">Agent autopilot</h3>
      <p className="mt-1 text-xs text-ink-muted">
        Guardrails run client-side — toggle what the agent watches automatically.
      </p>
      <ul className="mt-4 space-y-3">
        {AUTOPILOT_RULES.map((rule) => (
          <li key={rule.id} className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-[#1A1918]"
              checked={settings[rule.id]}
              onChange={(e) => onChange({ ...settings, [rule.id]: e.target.checked })}
            />
            <RuleLabel rule={rule} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function RuleLabel({ rule }: { rule: (typeof AUTOPILOT_RULES)[number] }) {
  return (
    <label className="cursor-pointer">
      <span className="text-xs font-semibold text-ink-secondary">{rule.label}</span>
      <p className="text-[11px] text-ink-muted mt-0.5 leading-snug">{rule.description}</p>
    </label>
  )
}