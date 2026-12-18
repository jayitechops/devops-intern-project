import { useState } from 'react'
import '../styles/NotFound.css'

function NotFound() {
  const [isDark, setIsDark] = useState(false)
  const [seconds, setSeconds] = useState(10)

  // Auto-redirect after 10 seconds
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      setSeconds(prev => {
        if (prev === 1) {
          window.location.href = '/'
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleGoHome = () => {
    window.location.href = '/'
  }

  const suggestions = [
    { icon: '🏠', text: 'Go to Home', path: '/' },
    { icon: '⚕️', text: 'Health Check', path: '/health' },
    { icon: '📚', text: 'Documentation', path: '#' },
    { icon: '🔧', text: 'Features', path: '#features' }
  ]

  return (
    <div className={`not-found-container ${isDark ? 'dark-mode' : ''}`}>
      {/* Background Animation */}
      <div className="animated-bg">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      {/* Header with theme toggle */}
      <header className="error-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">⚛️</span>
            <span>DevOps</span>
          </div>
          <button className="theme-toggle" onClick={() => setIsDark(!isDark)} title="Toggle dark mode">
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="error-main">
        <div className="error-content">
          {/* 404 Illustration */}
          <div className="error-illustration">
            <div className="error-code">404</div>
            <div className="error-animation">
              <div className="floating-404">4</div>
              <div className="floating-404 delay-1">0</div>
              <div className="floating-404 delay-2">4</div>
            </div>
          </div>

          {/* Error Message */}
          <div className="error-message">
            <h1 className="error-title">Oops! Page Not Found</h1>
            <p className="error-subtitle">
              The page you're looking for seems to have wandered off into the digital void.
            </p>
            <p className="error-description">
              Don't worry, we've got plenty of other amazing content waiting for you!
            </p>
          </div>

          {/* Error Info */}
          <div className="error-info">
            <div className="info-item">
              <span className="info-label">Error Code:</span>
              <span className="info-value">404</span>
            </div>
            <div className="info-item">
              <span className="info-label">Status:</span>
              <span className="info-value">Not Found</span>
            </div>
            <div className="info-item">
              <span className="info-label">Path:</span>
              <span className="info-value">{window.location.pathname}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Redirect in:</span>
              <span className="info-value countdown">{seconds}s</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="error-actions">
            <button className="btn btn-primary" onClick={handleGoHome}>
              🏠 Go Home
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => window.history.back()}
            >
              ← Go Back
            </button>
          </div>

          {/* Quick Links */}
          <div className="quick-links">
            <h3 className="links-title">Quick Navigation</h3>
            <div className="links-grid">
              {suggestions.map((suggestion, idx) => (
                <a 
                  key={idx}
                  href={suggestion.path}
                  className="link-card"
                  onClick={(e) => {
                    if (suggestion.path === '#') {
                      e.preventDefault()
                    } else if (suggestion.path.startsWith('#')) {
                      e.preventDefault()
                      window.location.href = suggestion.path
                    }
                  }}
                >
                  <span className="link-icon">{suggestion.icon}</span>
                  <span className="link-text">{suggestion.text}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Fun Messages */}
        <div className="fun-messages">
          <div className="message-card">
            <span className="emoji">🤔</span>
            <p>Did you mistype the URL?</p>
          </div>
          <div className="message-card">
            <span className="emoji">🔍</span>
            <p>Check your spelling and try again Not Found</p>
          </div>
          <div className="message-card">
            <span className="emoji">🚀</span>
            <p>Or explore our other pages</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="error-footer">
        <p>Lost in space? <a href="/">Return to home</a> or check the <a href="/health">health status</a></p>
        <p className="footer-credit">© 2024 DevOps Intern Project</p>
      </footer>
    </div>
  )
}

export default NotFound
