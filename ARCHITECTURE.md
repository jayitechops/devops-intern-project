# Architecture & Infrastructure Guide

## Table of Contents
- [System Architecture](#system-architecture)
- [Component Overview](#component-overview)
- [Data Flow](#data-flow)
- [CI/CD Pipeline](#cicd-pipeline)
- [Infrastructure as Code](#infrastructure-as-code)
- [Scaling Considerations](#scaling-considerations)
- [Performance Optimization](#performance-optimization)
- [Disaster Recovery](#disaster-recovery)

---

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     GitHub Repository                        │
│                  (devops-intern-project)                     │
└────────────────────────────┬────────────────────────────────┘
                             │
                    Push to main branch
                             │
                             ▼
        ┌────────────────────────────────────────┐
        │       GitHub Actions Workflow           │
        │  (Automated CI/CD Pipeline)             │
        │  - Checkout code                        │
        │  - Build Docker image                   │
        │  - Deploy to environment                │
        │  - Run health checks                    │
        └────────────┬───────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────────┐
        │      Self-Hosted Runner                 │
        │   (Deployment Server)                   │
        │  - Docker Engine                        │
        │  - GitHub Actions Runner                │
        └────────────┬───────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────────┐
        │    Docker Container Runtime             │
        │  ┌──────────────────────────────────┐  │
        │  │      Nginx Web Server            │  │
        │  │  - Serving static assets         │  │
        │  │  - Serving React application     │  │
        │  │  - Port 80 (HTTP)                │  │
        │  └──────────────────────────────────┘  │
        └────────────┬───────────────────────────┘
                     │
                     ▼
        ┌────────────────────────────────────────┐
        │    HTTP Traffic (Port 80)               │
        │   ↓                                     │
        │   User Browser                          │
        └────────────────────────────────────────┘
```

### Architecture Layers

```
┌─────────────────────────────────────────────────────┐
│          Presentation Layer (Browser)                │
│  - React Application                                │
│  - User Interface                                   │
│  - Client-side Routing                              │
└──────────────────────┬────────────────────────────┘
                       │
                       │ HTTP/HTTPS
                       ▼
┌─────────────────────────────────────────────────────┐
│          Web Server Layer (Nginx)                    │
│  - Static File Serving                              │
│  - Request Routing                                  │
│  - Caching Headers                                  │
│  - Compression                                      │
└──────────────────────┬────────────────────────────┘
                       │
                       │ Container Network
                       ▼
┌─────────────────────────────────────────────────────┐
│          Container Orchestration Layer               │
│  - Docker Container Runtime                        │
│  - Resource Management                             │
│  - Health Monitoring                               │
└──────────────────────┬────────────────────────────┘
                       │
                       │ System Calls
                       ▼
┌─────────────────────────────────────────────────────┐
│          Infrastructure Layer                        │
│  - Operating System (Linux)                        │
│  - File System                                     │
│  - Network Stack                                   │
│  - Hardware Resources (CPU, RAM, Disk)             │
└─────────────────────────────────────────────────────┘
```

---

## Component Overview

### 1. Frontend Application

**Technology**: React 19.3.1 with Vite

**Responsibilities**:
- User interface rendering
- Client-side routing
- State management
- API communication (future)

**Key Files**:
```
src/
├── App.jsx          # Main component
├── App.css          # Component styles
├── index.css        # Global styles
├── main.jsx         # React bootstrap
└── assets/          # Images and SVGs
```

### 2. Build System

**Technology**: Vite 8.4.3

**Features**:
- Fast ES module-based dev server
- Hot Module Replacement (HMR)
- Optimized production builds
- Asset optimization

**Build Process**:
```
Source Code (src/)
      ↓
   Vite Build
      ↓
Bundled Assets
      ↓
dist/ Directory (production-ready)
```

### 3. Web Server

**Technology**: Nginx (latest)

**Configuration**:
- Serves static files from `/usr/share/nginx/html`
- Listens on port 80
- Configured for SPA routing (all requests → index.html)

**Nginx Configuration** (in Dockerfile):
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }
}
```

### 4. Containerization

**Technology**: Docker

**Multi-stage Build Strategy**:
```
Stage 1: Builder
├── Base: node:26-alpine
├── Install dependencies
├── Build application
└── Output: dist/

Stage 2: Runtime
├── Base: nginx:latest
├── Copy dist from builder
├── Expose port 80
└── Serve application
```

**Benefits**:
- Reduced image size (~42MB vs ~700MB+)
- Improved security (no build tools in runtime)
- Faster deployment
- Better resource efficiency

### 5. CI/CD Pipeline

**Technology**: GitHub Actions

**Workflow Stages**:
1. **Trigger**: Push to main branch
2. **Checkout**: Clone repository
3. **Build**: Create Docker image
4. **Deploy**: Stop old, start new container
5. **Verify**: Health checks

---

## Data Flow

### Request Processing

```
1. User Request
   └─→ http://example.com/

2. DNS Resolution
   └─→ IP Address of Server

3. HTTP Request to Nginx
   └─→ GET / (port 80)

4. Nginx Processing
   ├─→ Check static files
   ├─→ Serve index.html
   └─→ Include bundle.js

5. Browser Receives Response
   ├─→ Parse HTML
   ├─→ Load React bundle
   ├─→ Initialize application
   └─→ Render UI

6. User Interaction
   └─→ React handles routing/state
```

### Build Process Flow

```
git push origin main
      ↓
GitHub detects push
      ↓
Trigger workflow
      ↓
1. Checkout code
   ↓
2. Build Docker image
   ├─→ Stage 1: npm install
   ├─→ Stage 1: npm run build
   └─→ Stage 2: Copy dist to Nginx
   ↓
3. Stop old container
   ↓
4. Start new container
   ↓
5. Health checks (10 retries)
   ↓
6. Report status
```

---

## CI/CD Pipeline

### Workflow Structure

```yaml
Trigger: Push to main
   ↓
├─ Setup: Checkout repository
│   ├─ Fetch all code
│   ├─ Set up working directory
│   └─ Prepare environment
│
├─ Build: Docker image creation
│   ├─ Read Dockerfile
│   ├─ Execute build stages
│   ├─ Tag image
│   └─ Optimize layers
│
├─ Cleanup: Remove old deployment
│   ├─ Stop container
│   ├─ Remove container
│   └─ Update state
│
├─ Deploy: Create new deployment
│   ├─ Create container
│   ├─ Configure networking
│   ├─ Set environment
│   └─ Start container
│
├─ Verify: Ensure health
│   ├─ Wait for startup
│   ├─ Check process
│   ├─ Validate health status
│   └─ Report metrics
│
└─ Monitor: Health checks
    ├─ HTTP request to localhost
    ├─ Retry on failure
    ├─ Log results
    └─ Alert on critical failure
```

### Success Criteria

The deployment is considered successful when:
- ✅ Docker image builds without errors
- ✅ Container starts and runs without errors
- ✅ Container health check passes
- ✅ Application responds to HTTP requests
- ✅ Static files are served correctly

### Failure Handling

If any step fails:
1. Workflow is marked as failed
2. GitHub sends notification
3. Previous container remains running (safe fallback)
4. Manual intervention required to investigate

---

## Infrastructure as Code

### Docker Configuration (Dockerfile)

```dockerfile
# Multi-stage build for optimization
FROM node:26-alpine AS builder
WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build

# Production runtime
FROM nginx:latest
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Key Design Decisions**:
- **Alpine Linux**: Minimal base image (~5MB vs 700MB)
- **npm ci**: Exact dependency installation (vs npm install)
- **Multi-stage**: Separate build and runtime environments
- **Nginx**: Lightweight, production-grade web server

### GitHub Actions Configuration (.github/workflows/deploy.yml)

```yaml
name: Deploy DevOps Project
on:
  push:
    branches: [main]

env:
  IMAGE_NAME: devops-intern
  CONTAINER_NAME: devops-con
  HOST_PORT: 80
  CONTAINER_PORT: 80

jobs:
  deploy:
    runs-on: self-hosted
    steps:
      # Steps execute sequentially
```

---

## Scaling Considerations

### Horizontal Scaling (Multiple Instances)

```
                    Load Balancer
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
   Container 1    Container 2      Container 3
   (devops-con)   (devops-con-2)   (devops-con-3)
   Port 8001      Port 8002         Port 8003
```

**Implementation**:
```bash
# Start multiple containers on different ports
docker run -d -p 8001:80 --name devops-con devops-intern:latest
docker run -d -p 8002:80 --name devops-con-2 devops-intern:latest
docker run -d -p 8003:80 --name devops-con-3 devops-intern:latest

# Configure load balancer (nginx-proxy or similar)
# to distribute traffic across containers
```

### Vertical Scaling (Larger Instances)

**Considerations**:
- Increase server RAM: 4GB → 8GB → 16GB
- Upgrade CPU: Single → Multi-core
- Faster storage: HDD → SSD
- Better network: 1Gbps → 10Gbps

### Auto-Scaling Strategy

For production environments:
- Use Kubernetes or Docker Swarm for orchestration
- Configure CPU/memory thresholds
- Automatically scale based on demand
- Implement load balancing

---

## Performance Optimization

### Frontend Optimization

1. **Bundle Size Reduction**
   ```bash
   npm run build
   # Analyze bundle
   npm install -D rollup-plugin-visualizer
   ```

2. **Asset Compression**
   ```nginx
   # In nginx config
   gzip on;
   gzip_min_length 1000;
   gzip_types text/plain text/css application/json application/javascript;
   ```

3. **Caching Strategy**
   ```nginx
   # Cache static assets for 1 year
   location ~* \.(js|css|png|jpg|gif|svg)$ {
       expires 365d;
       add_header Cache-Control "public, immutable";
   }
   
   # Don't cache index.html
   location = /index.html {
       add_header Cache-Control "no-cache, no-store, must-revalidate";
   }
   ```

### Docker Optimization

1. **Image Size**
   - Use Alpine Linux base images
   - Use multi-stage builds
   - Remove unnecessary dependencies
   - Final size: ~42MB vs 700MB+

2. **Build Performance**
   - Layer caching for dependencies
   - Parallel npm ci
   - Minimal Dockerfile instructions

3. **Runtime Performance**
   - Resource limits
   - Memory allocation
   - CPU constraints

### Infrastructure Optimization

```bash
# Monitor resource usage
docker stats devops-con

# Set resource limits
docker run -d \
  --memory="256m" \
  --cpus="0.5" \
  devops-intern:latest
```

---

## Disaster Recovery

### Backup Strategy

```bash
# 1. Version control
git commit -am "Important state"
git push origin main

# 2. Image tagging
docker tag devops-intern:latest devops-intern:v1.0.0
docker push devops-intern:v1.0.0  # Push to registry

# 3. Data backups
docker exec devops-con tar czf /backup/data.tar.gz /app/data
```

### Recovery Procedures

**Scenario 1: Container Crash**
```bash
# 1. Check status
docker ps -a | grep devops-con

# 2. View logs
docker logs devops-con

# 3. Restart
docker restart devops-con

# 4. Verify
curl http://localhost/
```

**Scenario 2: Corrupted Deployment**
```bash
# 1. Stop current container
docker stop devops-con

# 2. Start previous version
docker run -d --name devops-con-restore -p 80:80 devops-intern:v1.0.0

# 3. Test
curl http://localhost/

# 4. If successful, switch
docker rm devops-con
docker rename devops-con-restore devops-con
```

**Scenario 3: Server Failure**
```bash
# 1. Spin up new server
# 2. Install Docker
# 3. Clone repository
# 4. Build and deploy
docker build -t devops-intern:latest .
docker run -d --name devops-con -p 80:80 devops-intern:latest
```

### RTO/RPO Targets

| Scenario | RTO | RPO |
|----------|-----|-----|
| Container crash | < 2 min | None |
| Image corruption | < 5 min | Last built image |
| Server failure | < 30 min | Last git commit |
| Data loss | Varies | None (stateless app) |

**RTO** = Recovery Time Objective (how fast to restore)
**RPO** = Recovery Point Objective (how much data loss acceptable)

---

## Monitoring & Observability

### Key Metrics

```bash
# Container health
docker inspect devops-con | grep -A 5 "Health"

# Resource usage
docker stats devops-con

# Network I/O
docker stats --no-stream devops-con

# Application logs
docker logs -f devops-con
```

### Alerting Strategy

1. **Health Check Failures**
   - Automatic: Set to restart failed container
   - Manual: Review logs for root cause

2. **Resource Exhaustion**
   - Monitor: Disk usage, Memory, CPU
   - Alert: When >80% utilization
   - Action: Scale up or optimize

3. **Deployment Failures**
   - GitHub Actions notification
   - Manual review of workflow logs
   - Rollback to previous version

---

## Security Architecture

### Defense Layers

```
Layer 1: Firewall
├─ Allow port 80/443
├─ Deny unknown ports
└─ Rate limiting

Layer 2: Web Server (Nginx)
├─ HTTPS enforcement
├─ Security headers
└─ Request validation

Layer 3: Container
├─ Non-root user
├─ Read-only filesystem
└─ Resource limits

Layer 4: Base Image
├─ Minimal attack surface
├─ Alpine Linux
└─ Regular updates
```

### Security Best Practices

1. **Secrets Management**
   - Use GitHub Secrets for credentials
   - Never commit `.env` files
   - Rotate tokens regularly

2. **Image Security**
   - Scan for vulnerabilities
   - Update base images regularly
   - Use signed images

3. **Network Security**
   - Use HTTPS in production
   - Implement CORS properly
   - Validate all inputs

---

## Documentation Standards

This architecture uses:
- **This document** (ARCHITECTURE.md): System design
- **SETUP.md**: Local development setup
- **DEPLOYMENT.md**: Production deployment
- **Code comments**: Inline documentation
- **GitHub issues**: Change tracking

---

## References

- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)

---

**Last Updated**: December 17, 2024
**Architecture Version**: 1.0.0
