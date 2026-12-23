/**
 * DevOps Intern Project - Backend Server
 * Independent Express API server
 * 
 * This server runs independently and serves API endpoints
 * Frontend is a separate React/Vite application
 */

import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'
import os from 'os'
import { fileURLToPath } from 'url'
import pool from './db.js'
import { createTable, create as createMessage } from './models/ContactMessage.js'

// Get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000
const ENVIRONMENT = process.env.NODE_ENV || 'development'

// ===== MIDDLEWARE =====

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
}

app.use(cors(corsOptions))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended: true }))

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(`[${new Date().toISOString()}] ${req.method.padEnd(6)} ${req.path.padEnd(40)} ${res.statusCode} ${duration}ms`)
  })
  next()
})

// ===== DATA STORAGE =====

let appData = {
  features: [
    {
      id: 1,
      icon: '⚡',
      title: 'Lightning Fast',
      description: 'Next generation frontend tooling. It\'s fast!'
    },
    {
      id: 2,
      icon: '📦',
      title: 'Optimized',
      description: 'Roll up your code with pre-configured build optimizations'
    },
    {
      id: 3,
      icon: '🔥',
      title: 'HMR Support',
      description: 'Instant module replacement that really feels instant'
    },
    {
      id: 4,
      icon: '🎯',
      title: 'Plugin Ecosystem',
      description: 'Extendable API with full typings and ecosystem support'
    }
  ],
  stats: [
    { number: '10K+', label: 'Stars on GitHub' },
    { number: '500K+', label: 'Weekly Downloads' },
    { number: '100+', label: 'Community Plugins' }
  ]
}

let users = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@devops.local',
    role: 'admin',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 2,
    name: 'John Doe',
    email: 'john@example.com',
    role: 'user',
    createdAt: new Date('2024-01-15')
  }
]

// ===== ROOT ENDPOINT =====

/**
 * GET /
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'DevOps Intern Project API',
    version: '1.0.0',
    environment: ENVIRONMENT,
    status: 'running',
    endpoints: {
      app: '/app',
      users: '/users',
      health: '/health',
      status: '/api/status',
      metrics: '/api/health'
    },
    timestamp: new Date().toISOString()
  })
})

// ===== HEALTH ENDPOINTS =====

/**
 * GET /health
 * Simple health check
 */
app.get('/health', (req, res) => {
  res.type('text/plain')
  res.send('ok')
})

/**
 * GET /api/health
 * Detailed health metrics
 */
app.get('/api/health', (req, res) => {
  const uptime = process.uptime()
  const memory = process.memoryUsage()

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.round(uptime),
    environment: ENVIRONMENT,
    version: '1.0.0',
    services: {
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

/**
 * GET /api/status
 * API status
 */
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    message: 'Application is operational',
    timestamp: new Date().toISOString()
  })
})

// ===== APP ROUTES (/app endpoints) =====

/**
 * GET /app
 */
app.get('/app', (req, res) => {
  res.json({
    status: 'success',
    data: {
      name: 'DevOps Intern Project',
      version: '1.0.0',
      description: 'Modern DevOps website with health monitoring',
      endpoints: {
        features: '/app/features',
        stats: '/app/stats',
        messages: '/app/messages',
        config: '/app/config'
      },
      timestamp: new Date().toISOString()
    }
  })
})

/**
 * GET /app/features
 */
app.get('/app/features', (req, res) => {
  res.json({
    status: 'success',
    count: appData.features.length,
    data: appData.features,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /app/features/:id
 */
app.get('/app/features/:id', (req, res) => {
  const feature = appData.features.find(f => f.id === parseInt(req.params.id))
  if (!feature) {
    return res.status(404).json({
      status: 'error',
      message: 'Feature not found',
      id: req.params.id
    })
  }
  res.json({
    status: 'success',
    data: feature,
    timestamp: new Date().toISOString()
  })
})

/**
 * POST /app/features
 */
app.post('/app/features', (req, res) => {
  const { icon, title, description } = req.body

  if (!icon || !title || !description) {
    return res.status(400).json({
      status: 'error',
      message: 'Missing required fields: icon, title, description'
    })
  }

  const newFeature = {
    id: Math.max(...appData.features.map(f => f.id), 0) + 1,
    icon,
    title,
    description
  }

  appData.features.push(newFeature)

  res.status(201).json({
    status: 'success',
    message: 'Feature created',
    data: newFeature,
    timestamp: new Date().toISOString()
  })
})

/**
 * PUT /app/features/:id
 */
app.put('/app/features/:id', (req, res) => {
  const feature = appData.features.find(f => f.id === parseInt(req.params.id))
  if (!feature) {
    return res.status(404).json({
      status: 'error',
      message: 'Feature not found'
    })
  }

  if (req.body.icon) feature.icon = req.body.icon
  if (req.body.title) feature.title = req.body.title
  if (req.body.description) feature.description = req.body.description

  res.json({
    status: 'success',
    message: 'Feature updated',
    data: feature,
    timestamp: new Date().toISOString()
  })
})

/**
 * DELETE /app/features/:id
 */
app.delete('/app/features/:id', (req, res) => {
  const index = appData.features.findIndex(f => f.id === parseInt(req.params.id))
  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: 'Feature not found'
    })
  }

  const deleted = appData.features.splice(index, 1)[0]
  res.json({
    status: 'success',
    message: 'Feature deleted',
    data: deleted,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /app/stats
 */
app.get('/app/stats', (req, res) => {
  res.json({
    status: 'success',
    count: appData.stats.length,
    data: appData.stats,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /app/config
 */
app.get('/app/config', (req, res) => {
  res.json({
    status: 'success',
    data: {
      environment: ENVIRONMENT,
      version: '1.0.0',
      features: {
        darkMode: true,
        healthCheck: true,
        api: true
      },
      timestamp: new Date().toISOString()
    }
  })
})

/**
 * POST /app/messages
 */
app.post('/app/messages', async (req, res) => {
  const body = req.body || {}
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  if (!name || !email || !message) {
    return res.status(400).json({
      status: 'error',
      message: 'Missing required fields: name, email, message'
    })
  }

  if (name.length > 100 || email.length > 254 || message.length > 500) {
    return res.status(400).json({
      status: 'error',
      message: 'Name must be 100 characters or fewer, email 254 or fewer, and message 500 or fewer'
    })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid email address'
    })
  }

  if (!process.env.DATABASE_URL) {
    return res.status(503).json({
      status: 'error',
      message: 'Contact form is temporarily unavailable. Please try again later.'
    })
  }

  try {
    const row = await createMessage({ name, email, message })

    res.status(201).json({
      status: 'success',
      message: 'Message received',
      data: {
        id: row.id,
        name: row.name,
        email: row.email,
        message: row.message,
        timestamp: new Date(row.timestamp).toISOString(),
        read: row.read
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Contact message persistence failed:', error)
    res.status(500).json({
      status: 'error',
      message: 'Unable to submit your message. Please try again later.'
    })
  }
})

// ===== USERS ROUTES (/users endpoints) =====

/**
 * GET /users
 */
app.get('/users', (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10
  const offset = (page - 1) * limit

  const paginatedUsers = users.slice(offset, offset + limit)

  res.json({
    status: 'success',
    count: paginatedUsers.length,
    total: users.length,
    page,
    limit,
    data: paginatedUsers,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /users/:id
 */
app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id))
  if (!user) {
    return res.status(404).json({
      status: 'error',
      message: 'User not found'
    })
  }
  res.json({
    status: 'success',
    data: user,
    timestamp: new Date().toISOString()
  })
})

/**
 * POST /users
 */
app.post('/users', (req, res) => {
  const { name, email, role = 'user' } = req.body

  if (!name || !email) {
    return res.status(400).json({
      status: 'error',
      message: 'Missing required fields: name, email'
    })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid email address'
    })
  }

  if (users.some(u => u.email === email)) {
    return res.status(409).json({
      status: 'error',
      message: 'Email already exists'
    })
  }

  const newUser = {
    id: Math.max(...users.map(u => u.id), 0) + 1,
    name,
    email,
    role: role === 'admin' ? 'admin' : 'user',
    createdAt: new Date()
  }

  users.push(newUser)

  res.status(201).json({
    status: 'success',
    message: 'User created',
    data: newUser,
    timestamp: new Date().toISOString()
  })
})

/**
 * PUT /users/:id
 */
app.put('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id))
  if (!user) {
    return res.status(404).json({
      status: 'error',
      message: 'User not found'
    })
  }

  if (req.body.name) user.name = req.body.name
  if (req.body.email) user.email = req.body.email
  if (req.body.role) user.role = req.body.role === 'admin' ? 'admin' : 'user'

  res.json({
    status: 'success',
    message: 'User updated',
    data: user,
    timestamp: new Date().toISOString()
  })
})

/**
 * DELETE /users/:id
 */
app.delete('/users/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id))
  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: 'User not found'
    })
  }

  const user = users[index]
  if (user.role === 'admin' && users.filter(u => u.role === 'admin').length === 1) {
    return res.status(403).json({
      status: 'error',
      message: 'Cannot delete the last admin user'
    })
  }

  const deleted = users.splice(index, 1)[0]
  res.json({
    status: 'success',
    message: 'User deleted',
    data: deleted,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /users/search/:query
 */
app.get('/users/search/:query', (req, res) => {
  const query = req.params.query.toLowerCase()
  const results = users.filter(u =>
    u.name.toLowerCase().includes(query) ||
    u.email.toLowerCase().includes(query)
  )

  res.json({
    status: 'success',
    count: results.length,
    data: results,
    timestamp: new Date().toISOString()
  })
})

// ===== 404 HANDLER =====

app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'API endpoint not found',
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  })
})

// ===== ERROR HANDLER =====

app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal server error',
    timestamp: new Date().toISOString()
  })
})

// ===== START SERVER =====

async function connectWithRetry(retries = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const client = await pool.connect()
      await client.query('SELECT 1')
      client.release()
      return true
    } catch (err) {
      console.warn(`[db] Connection attempt ${attempt}/${retries} failed: ${err.message}`)
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, delayMs))
      }
    }
  }
  return false
}

async function startServer() {
  // Start listening immediately so the health check endpoint responds
  // even while the DB connection is being established.
  app.listen(PORT, () => {
    console.log(`\n${'='.repeat(60)}`)
    console.log('  Backend API Server Started')
    console.log(`${'='.repeat(60)}`)
    console.log(`✓ Server running on http://localhost:${PORT}`)
    console.log(`✓ Environment: ${ENVIRONMENT}`)
    console.log(`✓ Health Check: http://localhost:${PORT}/health`)
    console.log(`${'='.repeat(60)}\n`)
  })

  if (process.env.DATABASE_URL) {
    console.log('[db] Waiting for PostgreSQL…')
    const connected = await connectWithRetry(10, 3000)

    if (!connected) {
      console.error('[db] Could not connect to PostgreSQL after 10 attempts. Contact form will return 503.')
      return
    }

    console.log('✓ Connected to PostgreSQL')

    // Ensure the contact_messages table exists (idempotent).
    await createTable()
    console.log('✓ Database schema ready')
  } else {
    console.warn('DATABASE_URL is not configured; contact submissions will return 503.')
  }
}

startServer().catch(error => {
  console.error('Failed to start server:', error)
  process.exitCode = 1
})

export default app
