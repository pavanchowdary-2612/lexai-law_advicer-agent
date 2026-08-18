import { useState, useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble.jsx'
import TypingIndicator from './TypingIndicator.jsx'
import QuickScenarios from './QuickScenarios.jsx'
import CountrySelector from './CountrySelector.jsx'
import { useChat } from '../hooks/useChat.js'
import { useChatContext } from '../context/ChatContext.jsx'

export default function ChatInterface() {
  const { sendMessage, messages, isLoading } = useChat()
  const { state } = useChatContext()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  function handleSend() {
    if (!input.trim() || isLoading || !state.selectedCountry) return
    sendMessage(input)
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleTextareaInput(e) {
    setInput(e.target.value)
    // Auto-resize textarea
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'
  }

  function handleScenarioSelect(scenario) {
    setInput(scenario)
    textareaRef.current?.focus()
  }

  const showHero = messages.length === 0
  const needsCountry = !state.selectedCountry

  return (
    <div className="main-layout">
      {showHero && (
        <div className="hero-section">
          <div className="hero-label">
            <span>⚖️</span> AI Legal Rights Advisor
          </div>
          <h1 className="hero-title">
            Know Your Rights.<br />Fear No Injustice.
          </h1>
          <p className="hero-subtitle">
            Describe your legal situation in plain language. LexAI will analyze it,
            cite the exact laws that apply, tell you what to do, and empower you with
            the knowledge to take confident action.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-number">55+</div>
              <div className="hero-stat-label">Countries</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-number">∞</div>
              <div className="hero-stat-label">Legal Areas</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-number">24/7</div>
              <div className="hero-stat-label">Available</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-number">Free</div>
              <div className="hero-stat-label">Always</div>
            </div>
          </div>
        </div>
      )}

      {showHero && !needsCountry && (
        <QuickScenarios onSelect={handleScenarioSelect} />
      )}

      <div className="chat-container">
        <div className="messages-list">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}

          {isLoading && messages[messages.length - 1]?.content === '' && (
            <TypingIndicator
              searching={messages[messages.length - 1]?.searching}
              searchQuery={messages[messages.length - 1]?.searchQuery}
            />
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <div className="input-wrapper">
            <CountrySelector />
            
            <textarea
              ref={textareaRef}
              id="chat-input"
              className="chat-textarea"
              rows={1}
              placeholder={
                needsCountry
                  ? '🌍 Select a country first...'
                  : 'Describe your legal situation... (Shift+Enter for new line)'
              }
              value={input}
              onChange={handleTextareaInput}
              onKeyDown={handleKeyDown}
              disabled={needsCountry || isLoading}
            />
            <button
              id="send-button"
              className="send-button"
              onClick={handleSend}
              disabled={!input.trim() || isLoading || needsCountry}
              title="Send message"
            >
              {isLoading ? '⏳' : '➤'}
            </button>
          </div>
          <div className="input-hint">
            LexAI may ask clarifying questions before giving full legal advice · Press Enter to send
          </div>
        </div>
      </div>
    </div>
  )
}
