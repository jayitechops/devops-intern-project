# Deployment Guide - DevOps Intern Project

## Table of Contents
- [Overview](#overview)
- [Deployment Architecture](#deployment-architecture)
- [Prerequisites](#prerequisites)
- [Local Docker Setup](#local-docker-setup)
- [GitHub Actions CI/CD](#github-actions-cicd)
- [Production Deployment](#production-deployment)
- [Health Checks & Monitoring](#health-checks--monitoring)
- [Rollback Procedures](#rollback-procedures)
- [Troubleshooting](#troubleshooting)
- [Security Considerations](#security-considerations)

---

## Overview

This project uses a **containerized deployment approach** with:
- **Docker** for application containerization
- **GitHub Actions** for CI/CD automation
- **Nginx** for web serving
- **Multi-stage builds** for optimized image size

**Deployment Flow:**
```
Git Push → GitHub Actions → Docker Build → Container Deploy → Health Check
```

---

## Deployment Architecture

### Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| **Build Stage** | Node.js Alpine | 26-alpine |
| **Web Server** | Nginx | latest |
| **Package Manager** | npm | v9+ |
| **Platform** | Docker | v20.10+ |
| **CI/CD** | GitHub Actions | (hosted) |

### Container Architecture

```
┌─────────────────────────────────────────┐
│    Multi-Stage Docker Build             │
├─────────────────────────────────────────┤
│ Stage 1: Builder (Node.js)              │
│  ├── Install dependencies (npm ci)      │
│  ├── Build application (npm run build)  │
│  └── Output: /app/dist                  │
├─────────────────────────────────────────┤
│ Stage 2: Runtime (Nginx)                │
│  ├── Copy dist from builder             │
│  ├── Serve static files                 │
│  └── Expose port 80                     │
└─────────────────────────────────────────┘
```

---

## Prerequisites

### System Requirements

- **Docker Desktop** (macOS/Windows) or Docker Engine (Linux)
  - Version: 20.10 or higher
  - 4GB RAM minimum, 8GB recommended

- **Docker Compose** (optional, for local testing)
  - Version: 2.0 or higher

- **GitHub Account** with repository access
- **Self-hosted Runner** (for production deployment)
  - Linux/macOS/Windows with Docker installed
  - Outbound network access to GitHub

### Installation Verification

```bash
# Check Docker installation
docker --version
# Output: Docker version 20.10.x or higher

# Check Docker daemon is running
docker ps
# Should list containers or be empty (no error)

# Check Docker Compose (if installed)
docker-compose --version
```

---

## Local Docker Setup

### 1. Build Docker Image Locally

```bash
# Navigate to project root
cd devops-intern-project

# Build the Docker image
docker build -t devops-intern:latest .

# Verify image was created
docker images | grep devops-intern
```

**Output:**
```
REPOSITORY       TAG       IMAGE ID       CREATED         SIZE
devops-intern    latest    abc123def456   2 seconds ago    42MB
```

### 2. Run Container Locally

```bash
# Run the container
docker run -d \
  --name devops-con \
  -p 80:80 \
  devops-intern:latest

# Verify container is running
docker ps | grep devops-con
```

### 3. Test the Application

```bash
# Health check
curl http://localhost/

# View container logs
docker logs devops-con

# View detailed logs
docker logs -f devops-con
```

### 4. Stop and Remove Container

```bash
# Stop the container
docker stop devops-con

# Remove the container
docker rm devops-con

# Remove the image (optional)
docker rmi devops-intern:latest
```

### 5. Local Testing with Docker Compose (Optional)

Create a `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "80:80"
    container_name: devops-con
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost/"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
```

Run with Docker Compose:

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

---

## GitHub Actions CI/CD

### Workflow Overview

The workflow is defined in `.github/workflows/deploy.yml` and runs on:
- **Trigger**: Push to `main` branch
- **Runner**: Self-hosted runner
- **Actions**: Build → Deploy → Verify

### Workflow File Structure

```yaml
name: Deploy DevOps Project

on:
  push:
    branches:
      - main              # Trigger on main branch push

env:
  IMAGE_NAME: devops-intern
  CONTAINER_NAME: devops-con
  HOST_PORT: 80
  CONTAINER_PORT: 80

jobs:
  deploy:
    runs-on: self-hosted  # Uses your self-hosted runner
    steps:
      - Checkout code
      - Build Docker image
      - Stop old container
      - Deploy new container
      - Verify deployment
      - Run health checks
```

### Setting Up GitHub Actions

#### 1. Repository Secrets

Go to **Settings → Secrets and variables → Actions** and add:

```
DOCKER_HUB_USERNAME = your_docker_username
DOCKER_HUB_TOKEN = your_docker_access_token
DEPLOYMENT_HOST = your_server_ip
DEPLOYMENT_USER = deployment_user
```

#### 2. Self-Hosted Runner Setup

**On your deployment server:**

```bash
# Create runner directory
mkdir ~/actions-runner && cd ~/actions-runner

# Download runner
curl -o actions-runner-linux-x64-2.311.0.tar.gz \
  -L https://github.com/actions/runner/releases/download/v2.311.0/actions-runner-linux-x64-2.311.0.tar.gz

# Extract
tar xzf ./actions-runner-linux-x64-2.311.0.tar.gz

# Configure
./config.sh --url https://github.com/yourusername/devops-intern-project \
  --token YOUR_REGISTRATION_TOKEN

# Install as service
sudo ./svc.sh install

# Start service
sudo ./svc.sh start

# Check status
sudo ./svc.sh status
```

#### 3. Trigger Workflow

```bash
# Make a push to main branch
git add .
git commit -m "trigger deployment"
git push origin main

# Monitor workflow
# Go to: GitHub → Actions → Check workflow status
```

### Monitoring Workflow Execution

1. **GitHub Web UI**
   - Go to **Actions** tab
   - View workflow run details
   - Check logs for each step

2. **Command Line**
   ```bash
   # Using GitHub CLI (if installed)
   gh run list --repo yourusername/devops-intern-project
   gh run view <run-id>
   ```

---

## Production Deployment

### Manual Deployment Steps

If not using GitHub Actions, follow these steps:

#### 1. SSH to Production Server

```bash
ssh user@production-server.com

# Navigate to application directory
cd /path/to/devops-intern-project
```

#### 2. Update Application

```bash
# Pull latest code
git pull origin main

# Or manually download/copy files
```

#### 3. Build Docker Image

```bash
docker build -t devops-intern:v1.0.0 .
```

#### 4. Stop Old Container

```bash
# Stop running container
docker stop devops-con || true

# Remove container
docker rm devops-con || true
```

#### 5. Deploy New Container

```bash
docker run -d \
  --name devops-con \
  -p 80:80 \
  --restart unless-stopped \
  --health-cmd='curl -f http://localhost/ || exit 1' \
  --health-interval=30s \
  --health-timeout=10s \
  --health-retries=3 \
  devops-intern:v1.0.0
```

#### 6. Verify Deployment

```bash
# Wait for container to start
sleep 5

# Check if running
docker ps | grep devops-con

# Check logs
docker logs devops-con

# Test health
curl http://localhost/
```

### Deployment Environment Checklist

- [ ] Server has Docker installed and running
- [ ] Port 80 is available (or configured to different port)
- [ ] Git is installed (if pulling from repository)
- [ ] Sufficient disk space for Docker images and containers
- [ ] Network connectivity to GitHub (for pulling code)
- [ ] Firewall allows inbound traffic on port 80/443
- [ ] SSL/TLS certificate configured (if using HTTPS)

---

## Health Checks & Monitoring

### Built-in Health Checks

The workflow includes automatic health checks:

```bash
# Health check command
curl -fsS --max-time 5 "http://localhost/"

# Retries: 10 attempts with 5-second intervals
# Total timeout: ~50 seconds
```

### Manual Health Verification

```bash
# Check container is running
docker ps | grep devops-con

# Check container health status
docker inspect --format='{{json .State.Health.Status}}' devops-con
# Output: "healthy" or "unhealthy"

# View health check history
docker inspect devops-con | grep -A 10 "Health"

# Test endpoint
curl -v http://localhost/

# Check response status
curl -s -o /dev/null -w "%{http_code}" http://localhost/
# Should return: 200
```

### Application Logs

```bash
# View real-time logs
docker logs -f devops-con

# View last 100 lines
docker logs --tail 100 devops-con

# View logs with timestamp
docker logs -t devops-con

# View logs since specific time
docker logs --since 2024-01-15T10:00:00 devops-con
```

### Monitor Resource Usage

```bash
# CPU and memory usage
docker stats devops-con

# Container detailed stats
docker inspect devops-con

# System disk usage
docker system df

# Network usage
docker stats --no-stream
```

---

## Rollback Procedures

### Quick Rollback (Last Known Good Image)

```bash
# Save current container state
CURRENT_ID=$(docker ps -q -f name=devops-con)

# Stop current container
docker stop devops-con

# Remove current container
docker rm devops-con

# Run previous version
docker run -d \
  --name devops-con \
  -p 80:80 \
  devops-intern:previous-version

# Verify
curl http://localhost/
```

### Rollback Using Git

```bash
# View commit history
git log --oneline -10

# Revert to previous commit
git revert <commit-hash>

# Or reset to previous state
git reset --hard <commit-hash>

# Rebuild and deploy
docker build -t devops-intern:latest .
docker stop devops-con || true
docker rm devops-con || true
docker run -d --name devops-con -p 80:80 devops-intern:latest
```

### Tag Versioning for Easy Rollback

```bash
# Tag images by version
docker build -t devops-intern:v1.0.0 .
docker build -t devops-intern:v1.0.1 .
docker build -t devops-intern:latest .

# View all tags
docker images devops-intern

# Run specific version
docker run -d --name devops-con -p 80:80 devops-intern:v1.0.0
```

---

## Troubleshooting

### Issue: Container fails to start

```bash
# Check Docker daemon
docker ps

# View error logs
docker logs devops-con

# Check resource availability
docker system df

# Inspect container state
docker inspect devops-con
```

### Issue: Port 80 already in use

```bash
# Find process using port 80
lsof -i :80

# Kill process
sudo kill -9 <PID>

# Or use alternative port
docker run -d --name devops-con -p 8080:80 devops-intern:latest
```

### Issue: Health check fails

```bash
# Check if Nginx is running inside container
docker exec devops-con curl localhost/

# Check Nginx configuration
docker exec devops-con nginx -t

# View Nginx error logs
docker exec devops-con cat /var/log/nginx/error.log

# Check static files are present
docker exec devops-con ls -la /usr/share/nginx/html/
```

### Issue: GitHub Actions workflow fails

**Check logs:**
1. Go to GitHub → Actions
2. Click on the failed workflow run
3. Click on "deploy" job
4. Review each step's output

**Common issues:**
- Self-hosted runner offline: Restart the runner service
- Docker build fails: Check Dockerfile syntax and permissions
- Deployment fails: Verify port availability and container health

### Issue: Out of disk space

```bash
# Check Docker disk usage
docker system df

# Clean up unused images
docker image prune -a

# Clean up unused containers
docker container prune

# Clean up unused volumes
docker volume prune

# Full cleanup (warning: removes all unused resources)
docker system prune -a --volumes
```

---

## Security Considerations

### Best Practices

1. **Use specific image versions**
   ```dockerfile
   FROM node:26-alpine  # Specific version
   # Instead of:
   FROM node:latest     # Could break in future
   ```

2. **Non-root container execution**
   ```dockerfile
   USER appuser
   ```

3. **Minimal base images**
   - Use `-alpine` variants to reduce attack surface
   - Alpine Linux is ~50MB vs ~700MB for standard Node image

4. **Environment variables for secrets**
   ```bash
   docker run -e API_KEY=$API_KEY devops-intern:latest
   # Never hardcode secrets in Dockerfile or code
   ```

5. **Health checks**
   ```bash
   # Ensures only healthy containers receive traffic
   docker run --health-cmd="curl -f http://localhost/" devops-intern:latest
   ```

### Network Security

- Restrict port access with firewall rules
- Use HTTPS in production (enable SSL/TLS)
- Implement rate limiting at reverse proxy layer
- Keep Docker and system packages updated

### Image Security

```bash
# Scan for vulnerabilities
docker scan devops-intern:latest

# Update base images regularly
docker pull node:26-alpine

# Remove unnecessary layers
# - Combine RUN commands
# - Use .dockerignore
```

### Secrets Management

```bash
# Never commit secrets to git
# Use GitHub Secrets instead:

# In workflow file:
- name: Deploy
  env:
    API_KEY: ${{ secrets.API_KEY }}
  run: docker build --build-arg API_KEY=$API_KEY .
```

---

## Deployment Checklist

Before deploying to production:

- [ ] Code reviewed and merged to main branch
- [ ] All tests passing locally
- [ ] Docker image builds successfully
- [ ] Container runs without errors locally
- [ ] Health checks respond correctly
- [ ] All environment variables configured
- [ ] Secrets stored in GitHub or deployment server
- [ ] Firewall rules allow port 80/443
- [ ] SSL/TLS certificate installed (if needed)
- [ ] Rollback plan documented and tested
- [ ] Monitoring and logging configured
- [ ] Team notified of deployment
- [ ] Post-deployment verification completed

---

## Post-Deployment Verification

```bash
# 1. Check container running
docker ps | grep devops-con

# 2. Verify health status
docker inspect --format='{{json .State.Health}}' devops-con

# 3. Test endpoint
curl -I http://localhost/

# 4. Check logs for errors
docker logs devops-con

# 5. Monitor for 5 minutes
watch -n 5 'docker stats devops-con'
```

---

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Best Practices for Docker](https://docs.docker.com/develop/dev-best-practices/)
- [Container Security Best Practices](https://docs.docker.com/engine/security/)

---

**Last Updated**: December 17, 2024
**Deployment Version**: 1.0.0
