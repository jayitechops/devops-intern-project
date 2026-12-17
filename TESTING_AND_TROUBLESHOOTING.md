# Testing & Troubleshooting Guide

## Table of Contents
- [Local Testing](#local-testing)
- [Build Testing](#build-testing)
- [Docker Testing](#docker-testing)
- [Production Testing](#production-testing)
- [Performance Testing](#performance-testing)
- [Security Testing](#security-testing)
- [Troubleshooting Guide](#troubleshooting-guide)
- [Debug Tips](#debug-tips)

---

## Local Testing

### Manual Testing Checklist

#### 1. Development Server

```bash
# Start dev server
npm run dev

# Expected output:
# VITE v8.4.3  ready in 234 ms
# ➜  Local:   http://localhost:5173/
# ➜  press h to show help
```

**Test items:**
- [ ] Server starts without errors
- [ ] No console errors in terminal
- [ ] Application loads in browser at http://localhost:5173
- [ ] All UI components render correctly
- [ ] Navigation works (if applicable)
- [ ] HMR works (edit a file and see it update)

#### 2. UI Component Testing

```bash
# While dev server is running:
# 1. Check responsive design
#    - Open DevTools (F12)
#    - Toggle Device Toolbar (Ctrl+Shift+M)
#    - Test mobile, tablet, desktop sizes

# 2. Check dark mode (if applicable)
#    - Click theme toggle
#    - Verify styles update

# 3. Check interactions
#    - Click all buttons
#    - Hover effects appear
#    - Navigation works

# 4. Check forms (if applicable)
#    - Input fields work
#    - Validation messages appear
#    - Submission works
```

#### 3. Browser Compatibility

```bash
# Test in multiple browsers:
# - Chrome/Chromium ✓
# - Firefox ✓
# - Safari (macOS)
# - Edge ✓

# Common issues:
# - CSS compatibility: Use autoprefixer
# - JS compatibility: Check babel configuration
# - Feature detection: Use polyfills if needed
```

---

## Build Testing

### Production Build Validation

```bash
# 1. Create production build
npm run build

# Expected output:
# vite v8.4.3 building client environment for production...
# ✓ built in 304ms

# 2. Verify build artifacts
ls -la dist/

# Should contain:
# - index.html
# - assets/index-*.js (bundled JavaScript)
# - assets/index-*.css (bundled CSS)
# - assets/*.svg (images)
```

### Build Analysis

```bash
# 1. Check bundle size
ls -lh dist/assets/*.js
# Should be reasonable size (< 100KB for this project)

# 2. Test build artifacts
npm run preview

# Expected output:
# ➜  Local:   http://localhost:4173/
```

### Build Optimization

```bash
# Install visualization tool
npm install --save-dev rollup-plugin-visualizer

# Update vite.config.js:
import { visualizer } from "rollup-plugin-visualizer";

export default {
  plugins: [
    react(),
    visualizer({ open: true })
  ]
}

# Run build to analyze
npm run build
# Opens visualization in browser
```

---

## Docker Testing

### Docker Build Testing

```bash
# 1. Build the image
docker build -t devops-intern:test .

# Monitor output:
# - Stage 1 (Node): npm ci, npm run build
# - Stage 2 (Nginx): Copy dist
# - Final size should be ~42MB

# 2. Verify image was created
docker images | grep devops-intern

# Output should show:
# REPOSITORY       TAG    SIZE
# devops-intern    test   42MB
```

### Docker Runtime Testing

```bash
# 1. Run container
docker run -d \
  --name test-con \
  -p 8080:80 \
  devops-intern:test

# 2. Wait for startup
sleep 3

# 3. Check container status
docker ps | grep test-con

# Should show STATUS: Up X seconds

# 4. Test application
curl -s http://localhost:8080/ | head -20

# Should return HTML content

# 5. Check logs
docker logs test-con

# Should show Nginx startup messages

# 6. Cleanup
docker stop test-con
docker rm test-con
```

### Docker Layer Testing

```bash
# View layers and sizes
docker history devops-intern:test

# Expected layers:
# 1. Builder stage (Node environment)
# 2. Runtime stage (Nginx + dist)
# 3. Total size: ~42MB
```

---

## Production Testing

### Pre-Deployment Checklist

```bash
# 1. Code Quality
npm run lint

# 2. Build Verification
npm run build

# Verify dist/ contains:
# - index.html
# - assets/ directory with JS/CSS

# 3. Docker Build
docker build -t devops-intern:v1.0.0 .

# 4. Docker Runtime Test
docker run -d -p 8080:80 --name verify devops-intern:v1.0.0
sleep 5

# 5. Health Check
curl -v http://localhost:8080/

# Expected response:
# HTTP/1.1 200 OK
# Content-Type: text/html
# Content-Length: XXXX

# 6. Cleanup
docker stop verify
docker rm verify
```

### Deployment Verification

After deploying to production:

```bash
# 1. Check container running
docker ps | grep devops-con

# 2. Verify health status
docker inspect --format='{{json .State.Health}}' devops-con
# Output: {"Status":"healthy","FailingStreak":0,...}

# 3. Test endpoint
curl -I http://localhost/
# Expected: HTTP/1.1 200 OK

# 4. Check logs
docker logs --tail 20 devops-con

# 5. Monitor for 5 minutes
watch -n 5 'docker stats devops-con'
```

---

## Performance Testing

### Load Testing

```bash
# Install Apache Bench
# macOS: brew install httpd
# Ubuntu: sudo apt install apache2-utils

# Perform load test
ab -n 1000 -c 10 http://localhost/

# Results show:
# - Requests per second
# - Time per request
# - Failed requests (should be 0)

# Example output:
# Requests per second:    500 [#/sec] (mean)
# Time per request:       20.000 [ms] (mean)
# Transfer rate:          2500 [Kbytes/sec] received
```

### Memory & CPU Testing

```bash
# Monitor resource usage while under load
docker stats devops-con --no-stream

# Expected metrics:
# CONTAINER       MEM USAGE / LIMIT    CPU %
# devops-con      42.5MiB / 256MiB     0.5%

# Test with resource limits
docker run -d \
  --memory="256m" \
  --cpus="0.5" \
  -p 80:80 \
  devops-intern:latest
```

### Response Time Testing

```bash
# Using curl with timing
curl -w "@curl-format.txt" -o /dev/null -s http://localhost/

# Create curl-format.txt:
cat > curl-format.txt << 'EOF'
    time_namelookup:  %{time_namelookup}\n
    time_connect:     %{time_connect}\n
    time_appconnect:  %{time_appconnect}\n
    time_pretransfer: %{time_pretransfer}\n
    time_redirect:    %{time_redirect}\n
    time_starttransfer: %{time_starttransfer}\n
    ----------\n
    time_total:       %{time_total}\n
EOF

# Run test
curl -w "@curl-format.txt" -o /dev/null -s http://localhost/

# Typical results (should be < 100ms total):
# time_namelookup:  0.004
# time_connect:     0.008
# time_appconnect:  0.000
# time_pretransfer: 0.012
# time_redirect:    0.000
# time_starttransfer: 0.025
# ----------
# time_total:       0.050
```

---

## Security Testing

### Basic Security Checks

```bash
# 1. Check for hardcoded secrets
grep -r "password\|secret\|token\|key" src/
# Should return only test/example values

# 2. Check dependencies for vulnerabilities
npm audit

# 3. Check Docker base image for vulnerabilities
docker scan devops-intern:latest

# 4. Verify .gitignore excludes sensitive files
cat .gitignore
# Should include: .env, .env.local, secrets/
```

### OWASP Testing

```bash
# Common vulnerabilities to test for:

# 1. XSS (Cross-Site Scripting)
# - Input validation works
# - Output encoding applied
# - React handles this by default

# 2. CSRF (Cross-Site Request Forgery)
# - Token validation (if applicable)
# - SameSite cookie attribute set

# 3. SQL Injection (if database used)
# - Use parameterized queries
# - Validate all inputs

# 4. Security Headers
curl -I http://localhost/ | grep -i "security\|content"
# Should include appropriate headers
```

### Docker Security

```bash
# 1. Check for root user
docker exec devops-con ps aux | grep root

# 2. Verify read-only filesystem (if configured)
docker inspect devops-con | grep "ReadonlyRootfs"

# 3. Check for unnecessary capabilities
docker inspect devops-con | grep "CapAdd\|CapDrop"

# 4. Verify resource limits
docker inspect devops-con | grep "Memory\|CpuShares"
```

---

## Troubleshooting Guide

### Common Issues & Solutions

#### Issue 1: npm install fails

**Symptoms:**
```
npm ERR! code ENOENT
npm ERR! syscall open
npm ERR! path /path/package.json
npm ERR! errno -2
```

**Solutions:**
```bash
# 1. Verify file exists
ls package.json

# 2. Clear npm cache
npm cache clean --force

# 3. Remove and reinstall
rm -rf node_modules package-lock.json
npm install

# 4. Check Node/npm versions
node --version  # Should be v18+
npm --version   # Should be v9+
```

#### Issue 2: Port 5173 already in use

**Symptoms:**
```
error when starting dev server:
Error: EADDRINUSE: address already in use :::5173
```

**Solutions:**
```bash
# Method 1: Kill existing process (Linux/macOS)
lsof -i :5173
kill -9 <PID>

# Method 2: Use different port
npm run dev -- --port 5174

# Method 3: Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

#### Issue 3: Build fails

**Symptoms:**
```
error during build:
RollupError: Could not resolve 'module'
```

**Solutions:**
```bash
# 1. Check imports are correct
# verify relative paths: ../components/Button.jsx

# 2. Verify files exist
ls src/components/Button.jsx

# 3. Clear cache
rm -rf node_modules/.vite

# 4. Reinstall and rebuild
npm install
npm run build
```

#### Issue 4: Docker build fails

**Symptoms:**
```
error building image:
failed to solve with frontend dockerfile.v0
```

**Solutions:**
```bash
# 1. Check Dockerfile syntax
docker build --no-cache -t test .

# 2. Verify file permissions
ls -la Dockerfile

# 3. Check npm scripts exist
grep "build" package.json

# 4. Build with verbose output
docker build -t test . --progress=plain
```

#### Issue 5: Container won't start

**Symptoms:**
```
docker: Error response from daemon: failed to create shim task
```

**Solutions:**
```bash
# 1. Check Docker daemon
docker ps

# 2. Verify image exists
docker images | grep devops-intern

# 3. Check resource availability
docker system df

# 4. Clear Docker system
docker system prune -a

# 5. Restart Docker daemon
# macOS: killall Docker; open /Applications/Docker.app
# Linux: sudo systemctl restart docker
```

#### Issue 6: Health check fails

**Symptoms:**
```
Container is not running
Health check failed
```

**Solutions:**
```bash
# 1. Check container logs
docker logs devops-con

# 2. Test endpoint manually
docker exec devops-con curl localhost/

# 3. Check if Nginx is running
docker exec devops-con ps aux | grep nginx

# 4. Verify files exist
docker exec devops-con ls -la /usr/share/nginx/html/

# 5. Check Nginx config
docker exec devops-con nginx -t

# 6. View Nginx error logs
docker exec devops-con cat /var/log/nginx/error.log
```

---

## Debug Tips

### Enable Debug Logging

**Vite:**
```javascript
// vite.config.js
export default {
  logLevel: 'info',  // Options: 'info', 'warn', 'error', 'silent'
}
```

**Docker:**
```bash
# See build progress
docker build --progress=plain .

# See detailed logs
docker logs -t devops-con  # With timestamps
```

**GitHub Actions:**
```yaml
# In workflow file
- name: Debug
  run: |
    echo "Git status:"
    git status
    echo "Docker images:"
    docker images
    echo "Containers:"
    docker ps -a
```

### Browser DevTools

```javascript
// In console while app is running

// Check if service worker registered
navigator.serviceWorker.getRegistrations()

// Check performance timing
performance.getEntriesByType('navigation')

// View all network requests
// Network tab in DevTools

// Check console for errors
// Console tab in DevTools
```

### Docker Inspection

```bash
# Deep dive into container
docker exec -it devops-con bash

# Inside container, you can:
ls /usr/share/nginx/html/     # View served files
ps aux                         # View processes
curl localhost/                # Test locally
netstat -tuln | grep 80        # Check port bindings
df -h                          # Check disk space
```

### Git Debugging

```bash
# View all changes
git diff

# View staging area
git diff --cached

# View commit history
git log --oneline -10

# Undo last commit
git reset --soft HEAD~1

# Stash changes temporarily
git stash
git stash pop
```

### Network Debugging

```bash
# Check if port is accessible
netstat -tuln | grep 80

# Check firewall rules
sudo ufw status
sudo firewall-cmd --list-all

# Test remote connection
telnet localhost 80

# Monitor network traffic
sudo tcpdump -i any port 80
```

---

## Testing Strategy

### Recommended Testing Order

```
1. Local Development ✓
   ├─ npm install
   ├─ npm run dev
   └─ Manual browser testing

2. Code Quality ✓
   └─ npm run lint

3. Production Build ✓
   ├─ npm run build
   ├─ Verify dist/ contents
   └─ npm run preview

4. Docker Build ✓
   ├─ docker build
   ├─ Verify image size
   └─ docker history

5. Docker Runtime ✓
   ├─ docker run
   ├─ Health checks
   └─ Performance monitoring

6. Git Integration ✓
   ├─ git add & commit
   └─ git push

7. GitHub Actions ✓
   ├─ Workflow triggers
   ├─ Build succeeds
   └─ Deployment verified
```

---

## Performance Benchmarks

### Expected Metrics

| Metric | Target | Acceptable |
|--------|--------|-----------|
| Dev server startup | < 1s | < 2s |
| Build time | < 2s | < 5s |
| Bundle size | < 50KB | < 100KB |
| Docker image size | < 50MB | < 100MB |
| Container start time | < 2s | < 5s |
| HTTP response time | < 50ms | < 100ms |
| Requests/sec (10 concurrent) | > 100 | > 50 |

---

## Support & Resources

- [Vite Troubleshooting](https://vite.dev/guide/troubleshooting.html)
- [Docker Troubleshooting](https://docs.docker.com/config/containers/resource_constraints/)
- [GitHub Actions Debugging](https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows/about-support-bundles)
- [React DevTools](https://react.dev/learn/react-developer-tools)

---

**Last Updated**: December 17, 2024
**Testing Guide Version**: 1.0.0
