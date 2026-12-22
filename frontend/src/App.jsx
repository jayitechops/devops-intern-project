import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import HealthCheck from './pages/HealthCheck'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

function App() {
  const [activeNav, setActiveNav] = useState('home')
  const [isDark, setIsDark] = useState(false)
  const [currentPage, setCurrentPage] = useState('home')

  useEffect(() => {
    const handleRouting = () => {
      const path = window.location.pathname

      if (path === '/health') {
        setCurrentPage('health')
      } else if (path === '/contact') {
        setCurrentPage('contact')
      } else if (path === '/' || path === '') {
        setCurrentPage('home')
      } else {
        setCurrentPage('404')
      }
    }

    handleRouting()
    window.addEventListener('popstate', handleRouting)
    return () => window.removeEventListener('popstate', handleRouting)
  }, [])

  if (currentPage === 'health') {
    return <HealthCheck />
  }

  if (currentPage === 'contact') {
    return <Contact />
  }

  if (currentPage === '404') {
    return <NotFound />
  }

  const features = [
    {
      icon: '⚡',
      title: 'Lightning Fast',
      description: 'Next generation frontend tooling. It\'s fast!'
    },
    {
      icon: '📦',
      title: 'Optimized',
      description: 'Roll up your code with pre-configured build optimizations'
    },
    {
      icon: '🔥',
      title: 'HMR Support',
      description: 'Instant module replacement that really feels instant'
    },
    {
      icon: '🎯',
      title: 'Plugin Ecosystem',
      description: 'Extendable API with full typings and ecosystem support'
    }
  ]

  const stats = [
    { number: '10K+', label: 'Stars on GitHub' },
    { number: '500K+', label: 'Weekly Downloads' },
    { number: '100+', label: 'Community Plugins' }
  ]

  return (
    <div className={`app-container ${isDark ? 'dark-mode' : ''}`}>
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo">
            <span className="logo-icon">⚛️</span>
            <span>DevOps</span>
          </div>
          <ul className="nav-links">
            <li><a href="#home" className={activeNav === 'home' ? 'active' : ''} onClick={() => setActiveNav('home')}>Home</a></li>
            <li><a href="#features" className={activeNav === 'features' ? 'active' : ''} onClick={() => setActiveNav('features')}>Features</a></li>
            <li><a href="#stats" className={activeNav === 'stats' ? 'active' : ''} onClick={() => setActiveNav('stats')}>Stats</a></li>
            <li><a href="/contact" className={activeNav === 'contact' ? 'active' : ''}>Contact</a></li>
          </ul>
          <button className="theme-toggle" onClick={() => setIsDark(!isDark)} title="Toggle dark mode">
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">Build <span className="gradient-text">Modern Web Apps </span> Fast</h1>
            <h2 className="hero-title">🚀 Production <span className="gradient-text">GitHub Actions CI/CD Pipeline</span> </h2>
            <p className="hero-subtitle">The next generation frontend tooling. Get ready for a development experience that can't be beat.</p>
            <div className="hero-buttons">
              <button className="btn btn-primary">Get Started</button>
              <button className="btn btn-secondary">Learn More</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-box box-1">⚡</div>
            <div className="floating-box box-2">🚀</div>
            <div className="floating-box box-3">💡</div>
            <div className="floating-box box-4">🎯</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-header">
          <h2>Powerful Features</h2>
          <p>Everything you need to build amazing web applications</p>
        </div>
        <div className="features-grid">
          {features.map((feature, idx) => (
            <div key={idx} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="tech-stack-section">
        <div className="section-header">
          <h2>Built with Modern Tech</h2>
        </div>
        <div className="tech-stack">
          <div className="tech-card">
            <img src={reactLogo} alt="React" />
            <h3>React</h3>
            <p>The library for web and native user interfaces</p>
          </div>
          <div className="tech-card">
            <img src={viteLogo} alt="Vite" />
            <h3>Vite</h3>
            <p>Next generation frontend tooling</p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="stats-section">
        <div className="stats-grid">
          {stats.map((stat, idx) => (
            <div key={idx} className="stat-card">
              <div className="stat-number">{stat.number}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Start Building?</h2>
          <p>Join thousands of developers using modern tools</p>
          <button className="btn btn-primary btn-large">Start Your Project</button>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Documentation</h4>
            <ul>
              <li><a href="https://vite.dev/" target="_blank" rel="noopener noreferrer">Vite Docs</a></li>
              <li><a href="https://react.dev/" target="_blank" rel="noopener noreferrer">React Docs</a></li>
              <li><a href="/health" onClick={(e) => { e.preventDefault(); window.location.href = '/health' }}>Health Check</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Community</h4>
            <ul>
              <li><a href="https://github.com/vitejs/vite" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><a href="https://chat.vite.dev/" target="_blank" rel="noopener noreferrer">Discord</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Connect</h4>
            <ul>
              <li><a href="https://x.com/vite_js" target="_blank" rel="noopener noreferrer">X.com</a></li>
              <li><a href="https://bsky.app/profile/vite.dev" target="_blank" rel="noopener noreferrer">Bluesky</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 DevOps Intern Project. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
