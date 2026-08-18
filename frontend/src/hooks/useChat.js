import { useCallback } from 'react'
import { useChatContext } from '../context/ChatContext.jsx'

export function useChat() {
  const { state, dispatch } = useChatContext()

  const sendMessage = useCallback(async (content) => {
    if (!state.selectedCountry || !content.trim() || state.isLoading) return

    dispatch({ type: 'ADD_USER_MESSAGE', payload: content.trim() })
    dispatch({ type: 'ADD_AGENT_PLACEHOLDER' })

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content.trim(),
          country: state.selectedCountry.name,
          country_code: state.selectedCountry.code,
          legal_system: state.selectedCountry.legal_system,
          session_id: state.sessionId,
        }),
      })

      if (!response.ok) throw new Error(`HTTP error: ${response.status}`)

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const rawText = decoder.decode(value, { stream: true })
        const lines = rawText.split('\n')

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const jsonStr = line.slice(6).trim()
          if (!jsonStr) continue

          try {
            const data = JSON.parse(jsonStr)

            // AI response token
            if (data.text) {
              dispatch({ type: 'APPEND_AGENT_TOKEN', payload: data.text })
            }

            // Agent started a web search
            if (data.tool_start) {
              dispatch({ type: 'SET_SEARCHING', payload: data.query || 'legal resources' })
            }

            // Web search finished
            if (data.tool_end) {
              dispatch({ type: 'CLEAR_SEARCHING' })
            }

            // Turn complete
            if (data.done) {
              dispatch({ type: 'FINISH_AGENT_RESPONSE' })
            }

            // Error
            if (data.error) {
              console.error('Agent error:', data.error)
              dispatch({ type: 'SET_ERROR' })
            }
          } catch {
            // Partial JSON chunk — skip
          }
        }
      }
    } catch (err) {
      console.error('Stream error:', err)
      dispatch({ type: 'SET_ERROR' })
    }
  }, [state.selectedCountry, state.sessionId, state.isLoading, dispatch])

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    selectedCountry: state.selectedCountry,
    sendMessage,
  }
}
