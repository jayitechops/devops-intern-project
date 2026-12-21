# Separated Frontend & Backend Deployment Guide

## Overview

The application now has **completely separated frontend and backend services**:

```
Frontend Service (React/Vite)  ←→  Backend API Service (Express)
     Port 5173                         Port 3000
     (Dev) / Port 80 (Prod)
```

---

## Project Structure

```
devops-intern-project/
├── 📂 frontend/                      # Frontend files (React/Vite)
│   ├── src/                         # Source code
│   ├── public/                      # Static assets
│   ├── package.json                 # Frontend dependencies
│   ├── vite.config.js              # Vite configuration
│   └── Dockerfile.frontend         # Frontend Docker image
│
├── 📂 backend/                       # Backend API (Express)
│   ├── server.js                    # Express application
│   ├── package.json                 # Backend dependencies
│   ├── .env.example                 # Environment variables
│   ├── README.md                    # Backend documentation
│   └── Dockerfile.backend           # Backend Docker image
│
├── server.js                         # Frontend production server
├── Dockerfile                        # Main Dockerfile (legacy)
├── docker-compose.yml               # Multi-service orchestration
├── Dockerfile.frontend              # Frontend Docker config
├── Dockerfile.backend               # Backend Docker config
├── nginx.conf                       # Nginx reverse proxy
└── DEPLOYMENT_SEPARATE.md           # This file
```

---

## Development Setup

### Start Frontend (React/Vite)

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Frontend runs on: http://localhost:5173
```

### Start Backend (Express API)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Start development server
npm run dev
# Or production mode
npm start

# Backend runs on: http://localhost:3000
```

### Both Services

**Terminal 1: Frontend**
```bash
npm run dev
# http://localhost:5173
```

**Terminal 2: Backend**
```bash
cd backend
npm run dev
# http://localhost:3000
```

---

## Docker Development

### Using Docker Compose

```bash
# Start both services with Docker Compose
docker-compose up -d

# Frontend: http://localhost:5173
# Backend:  http://localhost:3000
# Nginx:    http://localhost:80
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Stop Services

```bash
docker-compose down
```

---

## Individual Docker Images

### Build Frontend Image

```bash
docker build -f Dockerfile.frontend -t devops-frontend .
```

### Build Backend Image

```bash
docker build -f Dockerfile.backend -t devops-backend ./backend
```

### Run Frontend Container

```bash
docker run -d -p 80:80 --name frontend devops-frontend
```

### Run Backend Container

```bash
docker run -d -p 3000:3000 --name backend devops-backend
```

---

## Production Deployment

### Docker Compose (Recommended)

```bash
# Production environment
docker-compose up -d

# This starts:
# - Frontend (Nginx on port 80)
# - Backend API (Node on port 3000)
# - Nginx Reverse Proxy (port 80 for frontend, 3000 for backend)
```

### Environment Variables

#### Frontend (.env or vite.config.js)
```
VITE_API_URL=http://backend:3000
```

#### Backend (backend/.env)
```
PORT=3000
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
```

---

## Kubernetes Deployment

### Frontend Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: devops-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: devops-frontend
  template:
    metadata:
      labels:
        app: devops-frontend
    spec:
      containers:
      - name: frontend
        image: devops-frontend:latest
        ports:
        - containerPort: 80
        readinessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 10
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /
            port: 80
          initialDelaySeconds: 30
          periodSeconds: 30
```

### Backend Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: devops-backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: devops-backend
  template:
    metadata:
      labels:
        app: devops-backend
    spec:
      containers:
      - name: backend
        image: devops-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: production
        - name: PORT
          value: "3000"
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 10
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 30
```

### Service Definitions

```yaml
# Frontend Service
apiVersion: v1
kind: Service
metadata:
  name: devops-frontend
spec:
  selector:
    app: devops-frontend
  ports:
  - port: 80
    targetPort: 80
  type: LoadBalancer

---
# Backend Service
apiVersion: v1
kind: Service
metadata:
  name: devops-backend
spec:
  selector:
    app: devops-backend
  ports:
  - port: 3000
    targetPort: 3000
  type: ClusterIP
```

---

## GitHub Actions CI/CD

### Frontend Pipeline

```yaml
name: Frontend Deploy
on:
  push:
    branches: [main]
    paths:
      - 'src/**'
      - 'package.json'

jobs:
  deploy:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v3
      
      - name: Build
        run: npm run build
      
      - name: Build Docker Image
        run: docker build -f Dockerfile.frontend -t devops-frontend .
      
      - name: Deploy
        run: docker run -d -p 80:80 devops-frontend
```

### Backend Pipeline

```yaml
name: Backend Deploy
on:
  push:
    branches: [main]
    paths:
      - 'backend/**'

jobs:
  deploy:
    runs-on: self-hosted
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker Image
        run: docker build -f Dockerfile.backend -t devops-backend ./backend
      
      - name: Deploy
        run: docker run -d -p 3000:3000 devops-backend
```

---

## Service Communication

### Frontend → Backend

Frontend (React) calls Backend (Express) API:

```javascript
// src/services/apiService.js
const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:3000'

export const appAPI = {
  getFeatures: () => fetch(`${API_BASE_URL}/app/features`).then(r => r.json())
}
```

### Configuration

**Development (Vite proxy)**
```javascript
// vite.config.js
server: {
  proxy: {
    '/app': { target: 'http://localhost:3000' },
    '/api': { target: 'http://localhost:3000' },
    '/users': { target: 'http://localhost:3000' }
  }
}
```

**Production (Direct API calls)**
```javascript
const API_BASE_URL = 'http://backend:3000'
// or
const API_BASE_URL = 'https://api.your-domain.com'
```

---

## Reverse Proxy (Nginx)

```nginx
upstream backend {
  server backend:3000;
}

upstream frontend {
  server frontend:80;
}

server {
  listen 80;
  
  # API routes to backend
  location /app {
    proxy_pass http://backend;
  }
  
  location /users {
    proxy_pass http://backend;
  }
  
  location /api {
    proxy_pass http://backend;
  }
  
  location /health {
    proxy_pass http://backend;
  }
  
  # Everything else to frontend
  location / {
    proxy_pass http://frontend;
    try_files $uri $uri/ /index.html;
  }
}
```

---

## Monitoring & Health Checks

### Frontend Health
```bash
curl http://localhost/
# Returns: HTML (200)
```

### Backend Health
```bash
curl http://localhost:3000/health
# Returns: ok

curl http://localhost:3000/api/health
# Returns: JSON with metrics
```

### Docker Health Status
```bash
docker ps
# Shows health status for each container
```

---

## Troubleshooting

### Frontend Can't Connect to Backend

**Problem**: CORS errors or connection refused

**Solution**:
```javascript
// Set correct backend URL
const API_BASE_URL = 'http://localhost:3000'  // Development
// or
const API_BASE_URL = 'http://backend:3000'    // Docker
```

### Services Can't Communicate

**Problem**: Container can't reach other container

**Solution**:
```bash
# Ensure using same network
docker-compose up

# Or specify network when running manually
docker network create devops-network
docker run --network devops-network devops-frontend
docker run --network devops-network devops-backend
```

### Port Already in Use

**Solution**:
```bash
# Find process using port
lsof -i :3000
lsof -i :5173
lsof -i :80

# Kill process
kill -9 <PID>

# Or use different port
docker run -p 8080:80 devops-frontend
```

---

## Scaling

### Horizontal Scaling (Multiple Instances)

```bash
# Using Docker Compose
docker-compose up -d --scale backend=3

# Or Kubernetes
kubectl scale deployment devops-backend --replicas=3
```

### Load Balancing

```nginx
upstream backend {
  server backend1:3000;
  server backend2:3000;
  server backend3:3000;
  
  least_conn;  # Load balancing strategy
}
```

---

## Checklist

### Before Deployment
- [ ] Frontend builds successfully
- [ ] Backend tests pass
- [ ] Environment variables configured
- [ ] Docker images build without errors
- [ ] Docker Compose services start
- [ ] Health checks pass
- [ ] API endpoints respond correctly

### After Deployment
- [ ] Frontend accessible
- [ ] Backend API responding
- [ ] Reverse proxy routing correctly
- [ ] Health checks passing
- [ ] Logs monitoring enabled
- [ ] Backups configured

---

## Documentation Files

- **BACKEND.md** - Backend API reference
- **SETUP.md** - Local development setup
- **DEPLOYMENT.md** - Original deployment guide
- **DEPLOYMENT_SEPARATE.md** - This file (separated services)

---

**Last Updated**: December 21, 2024
**Version**: 2.0.0 (Separated Architecture)
**Status**: ✅ Production Ready
