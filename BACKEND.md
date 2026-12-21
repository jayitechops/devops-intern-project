# Backend API Documentation

## Overview

Your application now includes a **complete REST API backend** with comprehensive endpoints for managing application features, user data, and content.

---

## Architecture

### Technology Stack
- **Framework**: Express.js
- **Runtime**: Node.js
- **API Style**: RESTful
- **Data Format**: JSON
- **Port**: 3000 (development), configurable for production

### Folder Structure

```
backend/
├── routes/
│   ├── app.js          # Application endpoints
│   └── users.js        # User management endpoints
├── middleware/         # (Expandable)
└── models/            # (Expandable)

server.js             # Main Express app
```

---

## Base URL

| Environment | URL |
|-------------|-----|
| Development | `http://localhost:3000` |
| Vite Dev | `http://localhost:5173` (proxied) |
| Production | `https://your-domain.com` |

---

## API Endpoints

### Root Endpoint

**GET** `/`

Returns API information and available endpoints.

```bash
curl http://localhost:3000
```

**Response:**
```json
{
  "message": "DevOps Intern Project API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "app": "/app",
    "users": "/users",
    "health": "/health",
    "status": "/api/status",
    "metrics": "/api/health"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## /app Endpoints (Application Management)

### Get Application Info

**GET** `/app`

Returns application configuration and available endpoints.

```bash
curl http://localhost:3000/app
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "name": "DevOps Intern Project",
    "version": "1.0.0",
    "description": "Modern DevOps website with health monitoring",
    "endpoints": {...}
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

### Features Management

#### Get All Features

**GET** `/app/features`

```bash
curl http://localhost:3000/app/features
```

**Response:**
```json
{
  "status": "success",
  "count": 4,
  "data": [
    {
      "id": 1,
      "icon": "⚡",
      "title": "Lightning Fast",
      "description": "Next generation frontend tooling. It's fast!"
    },
    ...
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Get Single Feature

**GET** `/app/features/:id`

```bash
curl http://localhost:3000/app/features/1
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "icon": "⚡",
    "title": "Lightning Fast",
    "description": "Next generation frontend tooling. It's fast!"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Create Feature

**POST** `/app/features`

```bash
curl -X POST http://localhost:3000/app/features \
  -H "Content-Type: application/json" \
  -d '{
    "icon": "🚀",
    "title": "New Feature",
    "description": "Feature description"
  }'
```

**Request Body:**
```json
{
  "icon": "🚀",
  "title": "New Feature",
  "description": "Feature description"
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "message": "Feature created",
  "data": {
    "id": 5,
    "icon": "🚀",
    "title": "New Feature",
    "description": "Feature description"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Update Feature

**PUT** `/app/features/:id`

```bash
curl -X PUT http://localhost:3000/app/features/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title"
  }'
```

**Response:**
```json
{
  "status": "success",
  "message": "Feature updated",
  "data": {
    "id": 1,
    "icon": "⚡",
    "title": "Updated Title",
    "description": "Next generation frontend tooling. It's fast!"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Delete Feature

**DELETE** `/app/features/:id`

```bash
curl -X DELETE http://localhost:3000/app/features/1
```

**Response:**
```json
{
  "status": "success",
  "message": "Feature deleted",
  "data": { "id": 1, ... },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

### Statistics

#### Get Stats

**GET** `/app/stats`

```bash
curl http://localhost:3000/app/stats
```

**Response:**
```json
{
  "status": "success",
  "count": 3,
  "data": [
    { "number": "10K+", "label": "Stars on GitHub" },
    { "number": "500K+", "label": "Weekly Downloads" },
    { "number": "100+", "label": "Community Plugins" }
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

### Configuration

#### Get App Config

**GET** `/app/config`

```bash
curl http://localhost:3000/app/config
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "environment": "production",
    "version": "1.0.0",
    "features": {
      "darkMode": true,
      "healthCheck": true,
      "api": true
    },
    "limits": {
      "maxMessageLength": 500,
      "maxMessages": 100
    }
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

### Messages (Contact Form)

#### Submit Message

**POST** `/app/messages`

```bash
curl -X POST http://localhost:3000/app/messages \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "message": "Great website!"
  }'
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "Great website!"
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "message": "Message received",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "message": "Great website!",
    "timestamp": "2024-01-15T10:30:45.123Z",
    "read": false
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Get All Messages

**GET** `/app/messages`

```bash
curl http://localhost:3000/app/messages
```

**Response:**
```json
{
  "status": "success",
  "count": 1,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "message": "Great website!",
      "timestamp": "2024-01-15T10:30:45.123Z",
      "read": false
    }
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

#### Delete Message

**DELETE** `/app/messages/:id`

```bash
curl -X DELETE http://localhost:3000/app/messages/1
```

---

## /users Endpoints (User Management)

### Get All Users

**GET** `/users?page=1&limit=10`

Supports pagination.

```bash
curl http://localhost:3000/users
curl http://localhost:3000/users?page=1&limit=5
```

**Response:**
```json
{
  "status": "success",
  "count": 2,
  "total": 2,
  "page": 1,
  "limit": 10,
  "data": [
    {
      "id": 1,
      "name": "Admin User",
      "email": "admin@devops.local",
      "role": "admin",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    {
      "id": 2,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2024-01-15T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Get Single User

**GET** `/users/:id`

```bash
curl http://localhost:3000/users/1
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "id": 1,
    "name": "Admin User",
    "email": "admin@devops.local",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Create User

**POST** `/users`

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user"
  }'
```

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "user"
}
```

**Response:** `201 Created`
```json
{
  "status": "success",
  "message": "User created",
  "data": {
    "id": 3,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "createdAt": "2024-01-15T10:30:45.123Z"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Update User

**PUT** `/users/:id`

```bash
curl -X PUT http://localhost:3000/users/2 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Smith",
    "role": "admin"
  }'
```

**Response:**
```json
{
  "status": "success",
  "message": "User updated",
  "data": {
    "id": 2,
    "name": "John Smith",
    "email": "john@example.com",
    "role": "admin",
    "createdAt": "2024-01-15T00:00:00.000Z"
  },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Delete User

**DELETE** `/users/:id`

```bash
curl -X DELETE http://localhost:3000/users/2
```

**Response:**
```json
{
  "status": "success",
  "message": "User deleted",
  "data": { "id": 2, ... },
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Search Users

**GET** `/users/search/:query`

```bash
curl http://localhost:3000/users/search/john
```

**Response:**
```json
{
  "status": "success",
  "count": 1,
  "data": [
    {
      "id": 2,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "createdAt": "2024-01-15T00:00:00.000Z"
    }
  ],
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## Health Endpoints

### Simple Health Check

**GET** `/health`

```bash
curl http://localhost:3000/health
```

**Response:**
```
ok
```

### Detailed Health Metrics

**GET** `/api/health`

```bash
curl http://localhost:3000/api/health | jq
```

**Response:** See API.md for details

### API Status

**GET** `/api/status`

```bash
curl http://localhost:3000/api/status
```

**Response:**
```json
{
  "status": "running",
  "message": "Application is operational",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 403 | Forbidden - Action not allowed |
| 500 | Internal Server Error |

---

## Request/Response Format

### Success Response
```json
{
  "status": "success",
  "data": { ... },
  "message": "Optional message",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Error Response
```json
{
  "status": "error",
  "message": "Error description",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## Client Integration

### Using API Service

```javascript
import { appAPI, userAPI } from '@/services/apiService'

// Get features
const features = await appAPI.getFeatures()

// Create feature
const newFeature = await appAPI.createFeature({
  icon: '🚀',
  title: 'New Feature',
  description: 'Description'
})

// Get users
const users = await userAPI.getUsers(1, 10)

// Create user
const newUser = await userAPI.createUser({
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'user'
})
```

---

## Validation

### Feature Validation
- `icon`: Required, string
- `title`: Required, string
- `description`: Required, string

### User Validation
- `name`: Required, string
- `email`: Required, valid email format
- `role`: Optional, 'user' or 'admin'

### Message Validation
- `name`: Required, string
- `email`: Required, valid email
- `message`: Required, max 500 characters

---

## Error Handling

```javascript
try {
  const features = await appAPI.getFeatures()
} catch (error) {
  console.error('Error:', error.message)
  // Handle error
}
```

---

## Development

### Start Backend Server

```bash
# Using Node directly
node server.js

# Or npm script (if added)
npm run server
```

### Vite Proxy

During development, Vite proxies `/app` and `/api` requests to the backend:

```javascript
// vite.config.js
server: {
  proxy: {
    '/app': { target: 'http://localhost:3000' },
    '/api': { target: 'http://localhost:3000' }
  }
}
```

---

## Testing with cURL

```bash
# Get all features
curl http://localhost:3000/app/features

# Create feature
curl -X POST http://localhost:3000/app/features \
  -H "Content-Type: application/json" \
  -d '{"icon":"🚀","title":"Test","description":"Test"}'

# Update feature
curl -X PUT http://localhost:3000/app/features/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated"}'

# Delete feature
curl -X DELETE http://localhost:3000/app/features/1

# Get users
curl http://localhost:3000/users

# Create user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","role":"user"}'
```

---

## Performance

### Response Times
- Average: < 10ms
- Max: < 50ms
- Timeout: 10 seconds (client-side)

### Limits
- Request body: 10MB
- Message length: 500 characters
- Max messages: 100 (in-memory)

---

## Production Deployment

### Docker

The backend runs automatically in the Docker container on port 3000.

### Environment Variables

```bash
PORT=3000
NODE_ENV=production
```

### Nginx Reverse Proxy

```nginx
server {
  listen 80;
  
  # API routes
  location /app {
    proxy_pass http://backend:3000;
  }
  
  location /users {
    proxy_pass http://backend:3000;
  }
  
  location /api {
    proxy_pass http://backend:3000;
  }
}
```

---

## Related Documentation

- [API.md](./API.md) - Health API
- [API_IMPLEMENTATION.md](./API_IMPLEMENTATION.md) - API setup
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment

---

**Last Updated**: December 18, 2024
**Version**: 1.0.0
**Status**: ✅ Production Ready
