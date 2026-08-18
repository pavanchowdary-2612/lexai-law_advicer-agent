import AgentResponse from './AgentResponse.jsx'

function formatTime(ts) {
  return new Date(ts || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`message-row ${isUser ? 'user' : 'agent'}`}>
      <div className={`message-avatar ${isUser ? 'user-avatar' : 'agent-avatar'}`}>
        {isUser ? '👤' : '⚖️'}
      </div>

      <div className="message-content-wrapper">
        {isUser ? (
          <div className="message-bubble user-bubble">
            {message.content}
          </div>
        ) : (
          <div className={`message-bubble agent-bubble ${message.streaming ? 'streaming' : ''}`}>
            {message.content
              ? <AgentResponse text={message.content} streaming={message.streaming} />
              : null
            }
          </div>
        )}
        <div className="message-time">{formatTime(message.id)}</div>
      </div>
    </div>
  )
}
