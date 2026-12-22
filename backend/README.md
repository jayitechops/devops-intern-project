# DevOps Intern Project - Backend API

**Independent backend API server** for the DevOps Intern Project

---

## 🚀 Quick Start

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
Copy-Item .env.example .env
```

### Development

```bash
# Start development server (with hot reload)
npm run dev

# Or start production server
npm start
```

Server runs on `http://localhost:3000`

---

## 📂 Project Structure

```
backend/
├── server.js                    # Main Express application
├── package.json                 # Dependencies
├── .env.example                 # Environment variables template
├── README.md                    # This file
└── routes/                      # (Optional) Route modules for scaling
```

---

## 🔌 API Endpoints

### Health Check
- `GET /health` - Simple health check
- `GET /api/health` - Detailed metrics
- `GET /api/status` - API status

### Application (`/app`)
- `GET /app` - App info
- `GET /app/features` - List features
- `POST /app/features` - Create feature
- `PUT /app/features/:id` - Update feature
- `DELETE /app/features/:id` - Delete feature
- `GET /app/stats` - Get statistics
- `GET /app/config` - Get configuration
- `POST /app/messages` - Submit contact message (stored in MongoDB Atlas)

### Users (`/users`)
- `GET /users` - List users (paginated)
- `GET /users/:id` - Get user
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `GET /users/search/:query` - Search users

---

## 🧪 Testing

### Using cURL

```bash
# Get features
curl http://localhost:3000/app/features

# Create feature
curl -X POST http://localhost:3000/app/features \
  -H "Content-Type: application/json" \
  -d '{"icon":"🚀","title":"New","description":"Test"}'

# Get users
curl http://localhost:3000/users
```

### Using JavaScript

```javascript
// Fetch features
const features = await fetch('/app/features').then(r => r.json())
console.log(features.data)
```

---

## 🌍 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `NODE_ENV` | development | Environment |
| `CORS_ORIGIN` | * | Allowed origins |
| `MONGODB_URI` | — | MongoDB Atlas connection string |

---

## 🐳 Docker

### Build Image

```bash
cd ../
docker build -t devops-intern-backend -f Dockerfile.backend .
```

### Run Container

```bash
docker run -d -p 3000:3000 devops-intern-backend
```

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^4.18.2 | Web framework |
| cors | ^2.8.5 | CORS middleware |
| dotenv | ^16.3.1 | Environment variables |
| mongoose | ^8.19.1 | MongoDB Atlas connection and models |

### Dev Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| nodemon | ^3.0.2 | Auto-reload |

---

## 🔄 Data Storage

Contact messages are stored in the MongoDB Atlas `contact_messages` collection.
Copy `.env.example` to `.env`, then set `MONGODB_URI` to your Atlas connection
string. In Atlas, create a database user and allow the backend's network address
in Network Access. Do not commit the real connection string.

When `MONGODB_URI` is missing, the API still starts for other endpoints, but
contact submissions return `503 Service Unavailable`. If MongoDB cannot connect
using a configured URI, the backend fails to start rather than accepting
submissions that cannot be persisted.

For Docker Compose, set `MONGODB_URI` in the repository root `.env` file or in
the shell before running `docker compose up`.

---

## 📋 API Response Format

### Success
```json
{
  "status": "success",
  "data": { ... },
  "count": 10,
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### Error
```json
{
  "status": "error",
  "message": "Error description",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

---

## 🔐 Validation

### Features
- `icon`: Required
- `title`: Required
- `description`: Required

### Users
- `name`: Required
- `email`: Required, valid format
- `role`: Optional ('user' or 'admin')

### Messages
- `name`: Required
- `email`: Required, valid format
- `message`: Required, max 500 chars

---

## 🚀 Production Deployment

### Environment Setup

```bash
# Create .env for production
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
```

### Docker

```bash
# Build multi-stage Docker image
docker build -t devops-intern-backend .

# Run with environment file
docker run -d -p 3000:3000 --env-file .env devops-intern-backend
```

### Process Manager (Optional)

Using PM2:

```bash
npm install -g pm2

# Start
pm2 start server.js --name "backend-api"

# Monitor
pm2 monit

# Logs
pm2 logs backend-api
```

---

## 📊 Performance

- Average response time: < 10ms
- Max response time: < 50ms
- Request body limit: 10MB

---

## 📚 Documentation

- **[BACKEND.md](../BACKEND.md)** - Complete API reference
- **[BACKEND_IMPLEMENTATION.md](../BACKEND_IMPLEMENTATION.md)** - Implementation details
- **[DEPLOYMENT.md](../DEPLOYMENT.md)** - Production deployment

---

## 🔄 Development Workflow

```bash
# Start backend
npm run dev

# In another terminal, start frontend
cd ../
npm run dev
```

Frontend will be available at `http://localhost:5173`
Backend will be available at `http://localhost:3000`

---

## 🤝 Integration with Frontend

### Frontend expects backend at:

```javascript
const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:3000'
```

### Configure in frontend `.env`:

```
VITE_API_URL=http://localhost:3000
```

---

## 📝 License

MIT

---

## 👤 Author

DevOps Intern Project

---

**Last Updated**: December 21, 2024
**Version**: 1.0.0
