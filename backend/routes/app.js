/**
 * Main App Routes for /app endpoint
 * Provides comprehensive API for frontend application
 */

const express = require('express')
const router = express.Router()

// Mock data storage (in production, use database)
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
  ],
  messages: []
}

/**
 * GET /app
 * Get application configuration and static data
 */
router.get('/', (req, res) => {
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
 * Get all application features
 */
router.get('/features', (req, res) => {
  res.json({
    status: 'success',
    count: appData.features.length,
    data: appData.features,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /app/features/:id
 * Get specific feature by ID
 */
router.get('/features/:id', (req, res) => {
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
 * GET /app/stats
 * Get application statistics
 */
router.get('/stats', (req, res) => {
  res.json({
    status: 'success',
    count: appData.stats.length,
    data: appData.stats,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /app/config
 * Get application configuration
 */
router.get('/config', (req, res) => {
  res.json({
    status: 'success',
    data: {
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
      features: {
        darkMode: true,
        healthCheck: true,
        api: true
      },
      limits: {
        maxMessageLength: 500,
        maxMessages: 100
      },
      timestamp: new Date().toISOString()
    }
  })
})

/**
 * POST /app/features
 * Create new feature (requires body)
 */
router.post('/features', (req, res) => {
  const { icon, title, description } = req.body

  // Validation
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
 * Update existing feature
 */
router.put('/features/:id', (req, res) => {
  const feature = appData.features.find(f => f.id === parseInt(req.params.id))

  if (!feature) {
    return res.status(404).json({
      status: 'error',
      message: 'Feature not found',
      id: req.params.id
    })
  }

  const { icon, title, description } = req.body

  // Update fields if provided
  if (icon) feature.icon = icon
  if (title) feature.title = title
  if (description) feature.description = description

  res.json({
    status: 'success',
    message: 'Feature updated',
    data: feature,
    timestamp: new Date().toISOString()
  })
})

/**
 * DELETE /app/features/:id
 * Delete feature
 */
router.delete('/features/:id', (req, res) => {
  const index = appData.features.findIndex(f => f.id === parseInt(req.params.id))

  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: 'Feature not found',
      id: req.params.id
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
 * POST /app/messages
 * Post a message (contact form, feedback, etc.)
 */
router.post('/messages', (req, res) => {
  const { name, email, message } = req.body

  // Validation
  if (!name || !email || !message) {
    return res.status(400).json({
      status: 'error',
      message: 'Missing required fields: name, email, message'
    })
  }

  if (message.length > 500) {
    return res.status(400).json({
      status: 'error',
      message: 'Message exceeds maximum length of 500 characters'
    })
  }

  // Email validation (basic)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid email address'
    })
  }

  const newMessage = {
    id: appData.messages.length + 1,
    name,
    email,
    message,
    timestamp: new Date().toISOString(),
    read: false
  }

  appData.messages.push(newMessage)

  res.status(201).json({
    status: 'success',
    message: 'Message received',
    data: newMessage,
    timestamp: new Date().toISOString()
  })
})

/**
 * GET /app/messages
 * Get all messages (admin only in production)
 */
router.get('/messages', (req, res) => {
  res.json({
    status: 'success',
    count: appData.messages.length,
    data: appData.messages,
    timestamp: new Date().toISOString()
  })
})

/**
 * DELETE /app/messages/:id
 * Delete message
 */
router.delete('/messages/:id', (req, res) => {
  const index = appData.messages.findIndex(m => m.id === parseInt(req.params.id))

  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: 'Message not found',
      id: req.params.id
    })
  }

  const deleted = appData.messages.splice(index, 1)[0]

  res.json({
    status: 'success',
    message: 'Message deleted',
    data: deleted,
    timestamp: new Date().toISOString()
  })
})

module.exports = router
