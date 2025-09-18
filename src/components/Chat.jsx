import React, { useState, useRef, useEffect } from 'react'
import MessageList from './MessageList.jsx'
import MessageInput from './MessageInput.jsx'
import './Chat.scss'

const Chat = ({ messages, onSendMessage, loading, sessionId }) => {
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  if (!sessionId) {
    return (
      <div className="chat chat--loading">
        <div className="chat__loading">
          <div className="spinner"></div>
          <p>Initializing chat session...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat">
      <div className="chat__messages">
        {messages.length === 0 ? (
          <div className="chat__welcome">
            <div className="chat__welcome-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <h2>Welcome to Voosh News Assistant</h2>
            <p>Ask me anything about recent news articles. I'll search through our news database to provide accurate, relevant information.</p>
            <div className="chat__suggestions">
              <p>Try asking:</p>
              <ul>
                <li>"What's the latest news about technology?"</li>
                <li>"Tell me about recent political developments"</li>
                <li>"What are the trending business stories?"</li>
              </ul>
            </div>
          </div>
        ) : (
          <MessageList messages={messages} />
        )}
        
        {loading && (
          <div className="chat__loading-message">
            <div className="message message--bot">
              <div className="message__avatar">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"></path>
                </svg>
              </div>
              <div className="message__content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <MessageInput onSendMessage={onSendMessage} disabled={loading} />
    </div>
  )
}

export default Chat