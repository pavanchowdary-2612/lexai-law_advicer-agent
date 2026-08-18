import { useEffect } from 'react'
import { ChatProvider } from './context/ChatContext.jsx'
import Header from './components/Header.jsx'
import CountrySelector from './components/CountrySelector.jsx'
import ChatInterface from './components/ChatInterface.jsx'
import RightsTicker from './components/RightsTicker.jsx'
import Footer from './components/Footer.jsx'

// ─── Particle Background ──────────────────────────────────────
function ParticlesBg() {
  return (
    <div className="particles-bg" aria-hidden="true">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${8 + Math.random() * 12}s`,
            animationDelay: `${Math.random() * 8}s`,
            width: Math.random() > 0.7 ? '3px' : '2px',
            height: Math.random() > 0.7 ? '3px' : '2px',
          }}
        />
      ))}
    </div>
  )
}

export default function App() {
  return (
    <ChatProvider>
      <ParticlesBg />
      <Header />
      <RightsTicker />
      <ChatInterface />
      <Footer />
    </ChatProvider>
  )
}
