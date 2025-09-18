import React from 'react'
import './Header.scss'

const Header = ({ onReset }) => {
  return (
    <header className="header">
      <div className="header__container">
        <div className="header__brand">
          <h1>Voosh News Assistant</h1>
          <p>Ask questions about recent news articles</p>
        </div>
        
        <button 
          className="header__reset-btn"
          onClick={onReset}
          title="Start new conversation"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10"></polyline>
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
          </svg>
          Reset Chat
        </button>
      </div>
    </header>
  )
}

export default Header