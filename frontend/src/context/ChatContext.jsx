import { createContext, useContext, useReducer } from 'react'

const ChatContext = createContext(null)

const initialState = {
  selectedCountry: null,
  messages: [],
  isLoading: false,
  sessionId: crypto.randomUUID(),
}

function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_COUNTRY':
      return {
        ...state,
        selectedCountry: action.payload,
        messages: [],
        sessionId: crypto.randomUUID(),
      }

    case 'ADD_USER_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, { role: 'user', content: action.payload, id: Date.now() }],
        isLoading: true,
      }

    case 'ADD_AGENT_PLACEHOLDER':
      return {
        ...state,
        messages: [
          ...state.messages,
          { role: 'assistant', content: '', streaming: true, searching: false, searchQuery: null, id: Date.now() + 1 }
        ],
      }

    case 'APPEND_AGENT_TOKEN':
      return {
        ...state,
        messages: state.messages.map((msg, idx) =>
          idx === state.messages.length - 1 && msg.role === 'assistant'
            ? { ...msg, content: msg.content + action.payload, searching: false }
            : msg
        ),
      }

    // Agent started a web search
    case 'SET_SEARCHING':
      return {
        ...state,
        messages: state.messages.map((msg, idx) =>
          idx === state.messages.length - 1 && msg.role === 'assistant'
            ? { ...msg, searching: true, searchQuery: action.payload }
            : msg
        ),
      }

    // Web search finished
    case 'CLEAR_SEARCHING':
      return {
        ...state,
        messages: state.messages.map((msg, idx) =>
          idx === state.messages.length - 1 && msg.role === 'assistant'
            ? { ...msg, searching: false, searchQuery: null }
            : msg
        ),
      }

    case 'FINISH_AGENT_RESPONSE':
      return {
        ...state,
        isLoading: false,
        messages: state.messages.map((msg, idx) =>
          idx === state.messages.length - 1 && msg.role === 'assistant'
            ? { ...msg, streaming: false, searching: false }
            : msg
        ),
      }

    case 'SET_ERROR':
      return {
        ...state,
        isLoading: false,
        messages: state.messages.map((msg, idx) =>
          idx === state.messages.length - 1 && msg.role === 'assistant'
            ? { ...msg, content: '⚠️ Something went wrong. Please try again.', streaming: false, searching: false, error: true }
            : msg
        ),
      }

    default:
      return state
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState)
  return (
    <ChatContext.Provider value={{ state, dispatch }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChatContext() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChatContext must be used within ChatProvider')
  return ctx
}
