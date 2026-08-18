const SCENARIOS = [
  { emoji: '💸', label: 'Online fraud / payment scam' },
  { emoji: '🏠', label: 'Landlord refusing to return deposit' },
  { emoji: '👮', label: 'Police asking for bribe' },
  { emoji: '💼', label: 'Employer not paying salary' },
  { emoji: '🛒', label: 'Received defective product' },
  { emoji: '🏢', label: 'Wrongful termination from job' },
  { emoji: '📱', label: 'Social media harassment / threats' },
  { emoji: '🏥', label: 'Medical negligence or malpractice' },
  { emoji: '🚗', label: 'Hit and run / road accident' },
  { emoji: '🏗️', label: 'Property encroachment by neighbor' },
]

export default function QuickScenarios({ onSelect }) {
  return (
    <div className="quick-scenarios">
      <div className="scenarios-label">⚡ Common situations — click to start</div>
      <div className="scenarios-grid">
        {SCENARIOS.map((s, i) => (
          <button
            key={i}
            id={`scenario-${i}`}
            className="scenario-chip"
            onClick={() => onSelect(s.label)}
          >
            <span>{s.emoji}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
