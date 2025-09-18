import React, { useState, useEffect } from 'react'
import Chat from './components/Chat.jsx'
import Header from './components/Header.jsx'
import apiService from './services/apiService.js'
import './styles/App.scss'

function App() {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    initializeSession()
  }, [])

  const initializeSession = async () => {
    try {
      // Check if we have a session in localStorage
      let storedSessionId = localStorage.getItem('voosh-chat-session')
      
      if (!storedSessionId) {
        // Create new session
        const response = await apiService.createSession()
        storedSessionId = response.sessionId
        localStorage.setItem('voosh-chat-session', storedSessionId)
      }
      
      setSessionId(storedSessionId)
      
      // Load chat history
      await loadChatHistory(storedSessionId)
    } catch (err) {
      setError('Failed to initialize chat session')
      console.error('Session initialization error:', err)
    }
  }

  const loadChatHistory = async (sessionId) => {
    try {
      const history = await apiService.getChatHistory(sessionId)
      setMessages(history)
    } catch (err) {
      console.error('Failed to load chat history:', err)
    }
  }

  const sendMessage = async (message) => {
    if (!sessionId || !message.trim()) return

    const userMessage = {
      id: Date.now(),
      text: message,
      isUser: true,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setLoading(true)
    setError(null)

    try {
      const response = await apiService.sendMessage(sessionId, message)
      
      const botMessage = {
        id: Date.now() + 1,
        text: response.answer,
        isUser: false,
        timestamp: new Date(),
        sources: response.sources
      }

      setMessages(prev => [...prev, botMessage])
    } catch (err) {
      setError('Failed to get response. Please try again.')
      console.error('Chat error:', err)
    } finally {
      setLoading(false)
    }
  }

  const resetSession = async () => {
    if (!sessionId) return

    try {
      await apiService.resetSession(sessionId)
      setMessages([])
      setError(null)
      
      // Create new session
      const response = await apiService.createSession()
      const newSessionId = response.sessionId
      localStorage.setItem('voosh-chat-session', newSessionId)
      setSessionId(newSessionId)
    } catch (err) {
      setError('Failed to reset session')
      console.error('Reset error:', err)
    }
  }

  return (
    <div className="app">
      <Header onReset={resetSession} />
      
      <main className="app__main">
        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}
        
        <Chat 
          messages={messages}
          onSendMessage={sendMessage}
          loading={loading}
          sessionId={sessionId}
        />
      </main>
    </div>
  )
}

export default App