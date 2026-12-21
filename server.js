/**
 * Frontend Development Server
 * Serves React/Vite static files
 * 
 * NOTE: Backend API is now a separate service
 * Backend runs on port 3000
 * Frontend runs on port 5173 (Vite) or port 80 (production)
 * 
 * This file is kept for production use with built frontend
 */

const express = require('express')
const path = require('path')
const app = express()

// Middleware
app.use(express.json())
app.use(express.static('dist'))

// SPA routing - all requests go to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// Start server
const PORT = process.env.PORT || 80
app.listen(PORT, () => {
  console.log(`\n✓ Frontend server running on http://localhost:${PORT}`)
  console.log(`✓ Backend API available at http://localhost:3000\n`)
})

module.exports = app
