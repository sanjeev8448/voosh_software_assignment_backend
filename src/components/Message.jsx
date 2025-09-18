import React from 'react'
import './Message.scss'

const Message = ({ message }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <div className={`message ${message.isUser ? 'message--user' : 'message--bot'}`}>
      {!message.isUser && (
        <div className="message__avatar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"></path>
          </svg>
        </div>
      )}
      
      <div className="message__content">
        <div className="message__text">
          {message.text}
        </div>
        
        {message.sources && message.sources.length > 0 && (
          <div className="message__sources">
            <p className="message__sources-title">Sources:</p>
            <ul>
              {message.sources.map((source, index) => (
                <li key={index} className="message__source">
                  <span className="message__source-score">
                    {Math.round(source.score * 100)}%
                  </span>
                  {source.content.substring(0, 120)}...
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="message__time">
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  )
}

export default Message