import { useState, useEffect, useRef } from 'react'
import { useChatContext } from '../context/ChatContext.jsx'
import { fetchCountries } from '../services/api.js'

export default function CountrySelector() {
  const { state, dispatch } = useChatContext()
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    fetchCountries().then(setCountries).catch(console.error)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const filtered = countries.filter(c =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.code.toLowerCase().includes(query.toLowerCase())
  )

  function select(country) {
    dispatch({ type: 'SET_COUNTRY', payload: country })
    setQuery('')
    setOpen(false)
  }

  const selected = state.selectedCountry

  return (
    <div className="compact-country-selector" ref={wrapperRef}>
      <button 
        className={`country-trigger-btn ${selected ? 'has-selection' : ''}`}
        onClick={() => setOpen(!open)}
        title="Select Country"
      >
        <span className="country-flag">{selected ? selected.flag : '🌍'}</span>
        <span className="country-name-short">{selected ? selected.name : 'Select Country'}</span>
        <span className="dropdown-arrow">▾</span>
      </button>

      {open && (
        <div className="compact-country-dropdown">
          <div className="compact-search-header">
            <span className="country-search-icon">🔍</span>
            <input
              autoFocus
              className="compact-search-input"
              type="text"
              placeholder="Search country..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
          
          <div className="compact-dropdown-list">
            {filtered.length === 0 ? (
              <div className="compact-country-option" style={{ color: 'var(--text-muted)' }}>
                No countries found
              </div>
            ) : (
              filtered.map(c => (
                <div
                  key={c.code}
                  className={`compact-country-option ${selected?.code === c.code ? 'active' : ''}`}
                  onClick={() => select(c)}
                >
                  <span className="country-flag">{c.flag}</span>
                  <div>
                    <div className="compact-country-name">{c.name}</div>
                    <div className="compact-legal-system">{c.legal_system}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
