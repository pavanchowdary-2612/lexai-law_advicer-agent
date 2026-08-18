export default function TypingIndicator({ searching, searchQuery }) {
  if (searching) {
    return (
      <div className="message-row agent">
        <div className="message-avatar agent-avatar">⚖️</div>
        <div className="message-content-wrapper">
          <div className="typing-indicator" style={{ borderColor: 'rgba(59,130,246,0.4)', background: 'rgba(59,130,246,0.06)' }}>
            <span style={{ fontSize: '16px' }}>🔍</span>
            <span className="typing-label" style={{ color: 'var(--blue)' }}>
              Searching the web{searchQuery ? `: "${searchQuery.slice(0, 50)}${searchQuery.length > 50 ? '...' : ''}"` : '...'}
            </span>
            <div className="typing-dots">
              <div className="typing-dot" style={{ background: 'var(--blue)' }} />
              <div className="typing-dot" style={{ background: 'var(--blue)' }} />
              <div className="typing-dot" style={{ background: 'var(--blue)' }} />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="message-row agent">
      <div className="message-avatar agent-avatar">⚖️</div>
      <div className="message-content-wrapper">
        <div className="typing-indicator">
          <span className="typing-label">LexAI is analyzing your situation</span>
          <div className="typing-dots">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        </div>
      </div>
    </div>
  )
}
