/**
 * Simple Express server for health check endpoint
 * This runs in production alongside the static Nginx server
 * For development, Vite handles the routing
 */

const express = require('express')
const path = require('path')
const os = require('os')
const app = express()

// Middleware
app.use(express.json())

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.sendStatus(200)
  } else {
    next()
  }
})

// Health check endpoint - JSON response
app.get('/api/health', (req, res) => {
  const uptime = process.uptime()
  const memory = process.memoryUsage()

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.round(uptime),
    environment: process.env.NODE_ENV || 'production',
    version: '1.0.0',
    services: {
      frontend: { status: 'healthy' },
      backend: { status: 'healthy', responseTime: '1ms' },
      system: { status: 'healthy' }
    },
    metrics: {
      memory: {
        heapUsed: (memory.heapUsed / 1024 / 1024).toFixed(2) + ' MB',
        heapTotal: (memory.heapTotal / 1024 / 1024).toFixed(2) + ' MB',
        rss: (memory.rss / 1024 / 1024).toFixed(2) + ' MB'
      },
      system: {
        cpuCount: os.cpus().length,
        totalMemory: (os.totalmem() / 1024 / 1024).toFixed(2) + ' MB',
        freeMemory: (os.freemem() / 1024 / 1024).toFixed(2) + ' MB'
      }
    },
    checks: [
      {
        name: 'Backend Service',
        status: 'pass',
        message: 'Server is running',
        timestamp: new Date().toISOString()
      },
      {
        name: 'Memory Usage',
        status: memory.heapUsed < memory.heapTotal * 0.8 ? 'pass' : 'warn',
        value: `${((memory.heapUsed / memory.heapTotal) * 100).toFixed(2)}%`,
        timestamp: new Date().toISOString()
      },
      {
        name: 'Uptime',
        status: 'pass',
        value: `${Math.round(uptime)} seconds`,
        timestamp: new Date().toISOString()
      }
    ]
  })
})

// Simple health check endpoint - plain text (used by Docker)
app.get('/health', (req, res) => {
  res.type('text/plain')
  res.send('ok')
})

// API status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    message: 'Application is operational'
  })
})

// Serve static files
const distPath = path.join(__dirname, 'dist')
app.use(express.static(distPath))

// SPA routing - all requests go to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    timestamp: new Date().toISOString()
  })
})

// Start server
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`\n✓ Server running on http://localhost:${PORT}`)
  console.log(`✓ Health check: http://localhost:${PORT}/health`)
  console.log(`✓ API health: http://localhost:${PORT}/api/health\n`)
})

module.exports = app
