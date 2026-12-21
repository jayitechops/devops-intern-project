/**
 * User Routes for /users endpoint
 * Handles user-related operations
 */

const express = require('express')
const router = express.Router()

// Mock user data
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

/**
 * GET /users
 * Get all users
 */
router.get('/', (req, res) => {
  // Support pagination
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
 * Get specific user
 */
router.get('/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id))

  if (!user) {
    return res.status(404).json({
      status: 'error',
      message: 'User not found',
      id: req.params.id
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
 * Create new user
 */
router.post('/', (req, res) => {
  const { name, email, role = 'user' } = req.body

  // Validation
  if (!name || !email) {
    return res.status(400).json({
      status: 'error',
      message: 'Missing required fields: name, email'
    })
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid email address'
    })
  }

  // Check if email already exists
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
 * Update user
 */
router.put('/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id))

  if (!user) {
    return res.status(404).json({
      status: 'error',
      message: 'User not found',
      id: req.params.id
    })
  }

  const { name, email, role } = req.body

  if (name) user.name = name
  if (email) user.email = email
  if (role) user.role = role === 'admin' ? 'admin' : 'user'

  res.json({
    status: 'success',
    message: 'User updated',
    data: user,
    timestamp: new Date().toISOString()
  })
})

/**
 * DELETE /users/:id
 * Delete user
 */
router.delete('/:id', (req, res) => {
  const index = users.findIndex(u => u.id === parseInt(req.params.id))

  if (index === -1) {
    return res.status(404).json({
      status: 'error',
      message: 'User not found',
      id: req.params.id
    })
  }

  // Prevent deleting last admin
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
 * GET /users/search/query
 * Search users
 */
router.get('/search/:query', (req, res) => {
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

module.exports = router
