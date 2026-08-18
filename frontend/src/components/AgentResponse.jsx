import { useState } from 'react'

// ─── Section definitions ──────────────────────────────────────
const SECTIONS = [
  { emoji: '⚖️', key: 'laws',      cssClass: 'section-laws',     title: 'Applicable Laws & Legal Framework' },
  { emoji: '📋', key: 'approach',  cssClass: 'section-approach',  title: 'Recommended Approach' },
  { emoji: '✅', key: 'steps',     cssClass: 'section-steps',     title: 'Action Steps' },
  { emoji: '⏰', key: 'time',      cssClass: 'section-time',      title: 'Time Limits & Urgency' },
  { emoji: '🛡️', key: 'rights',   cssClass: 'section-rights',    title: 'Your Rights' },
  { emoji: '📚', key: 'cases',     cssClass: 'section-cases',     title: 'Precedent & Similar Cases' },
  { emoji: '💡', key: 'tips',      cssClass: 'section-tips',      title: 'Important Tips' },
  { emoji: '🔗', key: 'resources', cssClass: 'section-resources', title: 'Official Resources' },
]

// Build a regex that matches any section header
const headerPattern = new RegExp(
  SECTIONS.map(s => `${s.emoji}\\s*\\*\\*[^\\n]+\\*\\*`).join('|'),
  'g'
)

// ─── Parse text into sections ─────────────────────────────────
function parseResponse(text) {
  const parts = []
  let lastIndex = 0
  let match

  const regex = new RegExp(
    SECTIONS.map(s => `(${s.emoji}\\s*\\*\\*[^\\n]+\\*\\*)`).join('|'),
    'g'
  )

  while ((match = regex.exec(text)) !== null) {
    // Any text before this header is "plain" content
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index).trim()
      if (plain) parts.push({ type: 'plain', content: plain })
    }

    const headerText = match[0]
    const sectionDef = SECTIONS.find(s => headerText.startsWith(s.emoji))
    const start = match.index + headerText.length

    // Find end of this section (next header or end of text)
    const nextMatch = regex.exec(text)
    if (nextMatch) {
      regex.lastIndex = nextMatch.index // reset for next iteration
    }

    const end = nextMatch ? nextMatch.index : text.length
    // We did regex.exec again, need to reset properly
    regex.lastIndex = end === text.length ? text.length : start

    // Slice body content
    let body = ''
    if (nextMatch) {
      body = text.slice(start, nextMatch.index).trim()
      regex.lastIndex = nextMatch.index
    } else {
      body = text.slice(start).trim()
    }

    if (sectionDef) {
      parts.push({ type: 'section', def: sectionDef, content: body })
    }
    lastIndex = regex.lastIndex
  }

  // Remaining plain text
  if (lastIndex < text.length) {
    const trailing = text.slice(lastIndex).trim()
    if (trailing) parts.push({ type: 'plain', content: trailing })
  }

  return parts
}

// ─── Simpler linear parser ────────────────────────────────────
function parseResponseLinear(text) {
  const lines = text.split('\n')
  const sections = []
  let current = null

  for (const line of lines) {
    const matched = SECTIONS.find(s => line.includes(s.emoji) && line.includes('**'))

    if (matched) {
      if (current) sections.push(current)
      current = { type: 'section', def: matched, lines: [] }
    } else if (current) {
      current.lines.push(line)
    } else {
      // Plain text before any section
      if (sections.length === 0 || sections[sections.length - 1].type !== 'plain') {
        sections.push({ type: 'plain', lines: [line] })
      } else {
        sections[sections.length - 1].lines.push(line)
      }
    }
  }

  if (current) sections.push(current)

  return sections.map(s => ({
    ...s,
    content: (s.lines || []).join('\n').trim(),
  }))
}

// ─── Render bold markdown ─────────────────────────────────────
function renderMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    return <span key={i}>{part}</span>
  })
}

// ─── Numbered Steps Renderer ──────────────────────────────────
function StepsRenderer({ content }) {
  const lines = content.split('\n').filter(l => l.trim())
  const numbered = lines.filter(l => /^\d+\./.test(l.trim()))

  if (numbered.length === 0) {
    return <div className="section-body">{renderMarkdown(content)}</div>
  }

  return (
    <ol className="step-list">
      {numbered.map((line, i) => {
        const text = line.replace(/^\d+\.\s*/, '').trim()
        return (
          <li key={i} className="step-item">
            <span className="step-number">{i + 1}</span>
            <span className="step-text">{renderMarkdown(text)}</span>
          </li>
        )
      })}
    </ol>
  )
}

// ─── Resource Card ────────────────────────────────────────────
function ResourceSection({ content }) {
  const [checked, setChecked] = useState({})

  const lines = content.split('\n').filter(l => l.trim())
  const urlLine = lines.find(l => l.includes('http'))
  const docLines = lines.filter(l => l.match(/^[•\-\*]\s/) || l.match(/^\d+\./))
  const nameLine = lines.find(l => !l.includes('http') && !l.match(/^[•\-\*]\s/) && l.trim())

  const url = urlLine ? urlLine.match(/https?:\/\/[^\s)]+/)?.[0] : null

  function toggleDoc(i) {
    setChecked(prev => ({ ...prev, [i]: !prev[i] }))
  }

  return (
    <div className="resource-card">
      <div className="resource-card-header">
        <div className="resource-name">{nameLine || 'Official Portal'}</div>
        {url && (
          <a className="resource-link" href={url} target="_blank" rel="noopener noreferrer">
            Open Portal →
          </a>
        )}
      </div>
      {url && (
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
          🔗 {url}
        </div>
      )}
      {docLines.length > 0 && (
        <>
          <div className="resource-docs-label">📋 Keep these ready before filing:</div>
          {docLines.map((line, i) => {
            const text = line.replace(/^[•\-\*\d\.]\s*/, '').trim()
            return (
              <div key={i} className="resource-doc-item">
                <div
                  className={`doc-checkbox ${checked[i] ? 'checked' : ''}`}
                  onClick={() => toggleDoc(i)}
                >
                  {checked[i] ? '✓' : ''}
                </div>
                <span style={{ textDecoration: checked[i] ? 'line-through' : 'none', opacity: checked[i] ? 0.5 : 1 }}>
                  {text}
                </span>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

// ─── Follow-up prompt detector ────────────────────────────────
function hasFollowupPrompt(text) {
  return text.includes('Do you have any questions') || text.includes('would you like me to explain')
}

function stripFollowupPrompt(text) {
  return text
    .replace(/---\s*\n?\*Do you have any questions[^*]*\*/i, '')
    .replace(/\*Do you have any questions[^*]*\*/i, '')
    .trim()
}

// ─── Main Component ───────────────────────────────────────────
export default function AgentResponse({ text, streaming }) {
  if (!text) return null

  const showFollowup = !streaming && hasFollowupPrompt(text)
  const cleanText = showFollowup ? stripFollowupPrompt(text) : text

  const sections = parseResponseLinear(cleanText)

  // If no sections parsed, render as plain text
  const hasSections = sections.some(s => s.type === 'section')
  if (!hasSections) {
    return (
      <div className="agent-response">
        <div className="response-section section-plain">
          <div className="section-body" style={{ whiteSpace: 'pre-wrap' }}>
            {renderMarkdown(cleanText)}
          </div>
        </div>
        {showFollowup && (
          <div className="followup-prompt">
            💬 Do you have any questions about these steps, or would you like me to explain any part in more detail?
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="agent-response">
      {sections.map((section, i) => {
        if (section.type === 'plain') {
          if (!section.content) return null
          return (
            <div key={i} className="response-section section-plain">
              <div className="section-body" style={{ whiteSpace: 'pre-wrap' }}>
                {renderMarkdown(section.content)}
              </div>
            </div>
          )
        }

        const { def, content } = section

        return (
          <div key={i} className={`response-section ${def.cssClass}`}>
            <div className="section-header">
              <span className="section-emoji">{def.emoji}</span>
              <span className="section-title">{def.title}</span>
            </div>

            {def.key === 'steps' ? (
              <StepsRenderer content={content} />
            ) : def.key === 'resources' ? (
              <ResourceSection content={content} />
            ) : (
              <div className="section-body" style={{ whiteSpace: 'pre-wrap' }}>
                {renderMarkdown(content)}
              </div>
            )}
          </div>
        )
      })}

      {showFollowup && (
        <div className="followup-prompt">
          💬 Do you have any questions about these steps, or would you like me to explain any part in more detail?
        </div>
      )}
    </div>
  )
}
