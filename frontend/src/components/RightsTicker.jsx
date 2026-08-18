const FACTS = [
  '⚖️ You have the right to remain silent when questioned by police',
  '🛡️ Every person is innocent until proven guilty',
  '📋 You can file an RTI request to access any government information',
  '💰 Wage theft is a criminal offense in most countries',
  '🏠 A landlord cannot evict you without proper legal notice',
  '🚨 You can refuse illegal orders from any authority',
  '📱 Cybercrime complaints must be filed within 3 years in most jurisdictions',
  '💼 Wrongful termination entitles you to compensation',
  '🔒 Your right to privacy is a fundamental right in most countries',
  '📜 Contracts signed under duress or fraud are legally void',
  '🏥 Medical negligence is a punishable offense — you can sue',
  '👶 Child labor is illegal in every country signatory to ILO conventions',
  '🤝 You have the right to a fair trial and legal representation',
  '🌐 Online fraud is prosecutable even if the fraudster is in another country',
  '📣 Freedom of speech does not protect threats, defamation, or incitement',
]

// Duplicate for seamless loop
const ITEMS = [...FACTS, ...FACTS]

export default function RightsTicker() {
  return (
    <div className="rights-ticker">
      <span className="ticker-label">Know Your Rights</span>
      <div className="ticker-track">
        {ITEMS.map((fact, i) => (
          <span key={i} className="ticker-item">
            <span className="ticker-dot" />
            {fact}
          </span>
        ))}
      </div>
    </div>
  )
}
