# Health API Documentation

## Overview

Your application now includes comprehensive health check APIs that allow you to monitor system status, performance metrics, and service availability.

---

## Endpoints

### 1. Simple Health Check

**Endpoint**: `GET /health`

**Response Type**: `text/plain`

**Status Code**: `200 OK`

**Response Body**:
```
ok
```

**Purpose**: Fast, lightweight health check for Docker, load balancers, and monitoring systems.

**Example**:
```bash
curl http://localhost:5173/health
# Output: ok
```

**Use Cases**:
- Docker health checks
- Load balancer health probes
- Simple uptime monitoring
- Quick status verification

---

### 2. Detailed Health Metrics

**Endpoint**: `GET /api/health`

**Response Type**: `application/json`

**Status Code**: `200 OK`

**Response Example**:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "uptime": 3600,
  "environment": "production",
  "version": "1.0.0",
  "services": {
    "frontend": { "status": "healthy" },
    "backend": { "status": "healthy", "responseTime": "1ms" },
    "system": { "status": "healthy" }
  },
  "metrics": {
    "memory": {
      "heapUsed": "45.23 MB",
      "heapTotal": "120.50 MB",
      "rss": "156.78 MB"
    },
    "system": {
      "cpuCount": 4,
      "totalMemory": "8192.00 MB",
      "freeMemory": "2048.50 MB"
    }
  },
  "checks": [
    {
      "name": "Backend Service",
      "status": "pass",
      "message": "Server is running",
      "timestamp": "2024-01-15T10:30:45.123Z"
    },
    {
      "name": "Memory Usage",
      "status": "pass",
      "value": "37.53%",
      "timestamp": "2024-01-15T10:30:45.123Z"
    },
    {
      "name": "Uptime",
      "status": "pass",
      "value": "3600 seconds",
      "timestamp": "2024-01-15T10:30:45.123Z"
    }
  ]
}
```

**Example**:
```bash
curl http://localhost:5173/api/health | jq
```

**Use Cases**:
- Comprehensive system monitoring
- Kubernetes liveness/readiness probes
- Detailed metrics collection
- Monitoring dashboards

---

### 3. API Status Check

**Endpoint**: `GET /api/status`

**Response Type**: `application/json`

**Status Code**: `200 OK`

**Response Example**:
```json
{
  "status": "running",
  "message": "Application is operational"
}
```

**Example**:
```bash
curl http://localhost:5173/api/status
```

**Use Cases**:
- Quick status verification
- Application readiness check
- Basic API health

---

## Client-Side API Module

### Import the Health API

```javascript
import {
  checkHealthSimple,
  fetchHealthMetrics,
  fetchApiStatus,
  checkCompleteHealth,
  pollHealthStatus,
  stopPollingHealthStatus,
  getHealthStatusString,
  getHealthColor
} from '@/api/health'
```

### Available Functions

#### `checkHealthSimple()`

Simple health check (returns boolean).

```javascript
const isHealthy = await checkHealthSimple()
// Returns: true or false
```

#### `fetchHealthMetrics()`

Fetch detailed health metrics.

```javascript
const result = await fetchHealthMetrics()
// Returns: { success: true, data: {...} } or { success: false, error: "..." }
```

#### `fetchApiStatus()`

Fetch API status.

```javascript
const result = await fetchApiStatus()
// Returns: { success: true, data: {...} } or { success: false, error: "..." }
```

#### `checkCompleteHealth()`

Comprehensive health check with all endpoints.

```javascript
const health = await checkCompleteHealth()
// Returns: {
//   timestamp: "2024-01-15T10:30:45.123Z",
//   responseTime: "123.45ms",
//   endpoints: { simple: {...}, metrics: {...}, status: {...} },
//   data: { metrics, status },
//   healthy: true
// }
```

#### `pollHealthStatus(callback, interval)`

Poll health status at regular intervals.

```javascript
const intervalId = pollHealthStatus((health) => {
  console.log('Health:', health)
}, 30000) // Every 30 seconds

// Stop polling when done
stopPollingHealthStatus(intervalId)
```

#### `getHealthStatusString(healthData)`

Get status as string.

```javascript
const status = getHealthStatusString(health)
// Returns: "🟢 Healthy" or "🔴 Unhealthy"
```

#### `getHealthColor(healthData)`

Get color for UI display.

```javascript
const color = getHealthColor(health)
// Returns: "#10b981" (green) or "#ef4444" (red)
```

---

## Health Service (Singleton)

### Import the Service

```javascript
import { healthService } from '@/services/healthService'
```

### Available Methods

#### `checkSimpleHealth()`
Check simple health endpoint.

#### `checkDetailedHealth()`
Check detailed health endpoint.

#### `checkApiStatus()`
Check API status endpoint.

#### `checkCompleteHealth()`
Perform complete health check.

#### `startPolling(interval)`
Start polling health status.

```javascript
healthService.startPolling(30000) // Poll every 30 seconds
```

#### `stopPolling()`
Stop polling.

```javascript
healthService.stopPolling()
```

#### `subscribe(callback)`
Subscribe to health updates.

```javascript
const unsubscribe = healthService.subscribe((health) => {
  console.log('Health updated:', health)
})

// Unsubscribe when done
unsubscribe()
```

#### `getLastHealth()`
Get current health status.

```javascript
const health = healthService.getLastHealth()
```

#### `getHealthText(healthData)`
Get status as text.

```javascript
const text = healthService.getHealthText()
// Returns: "Healthy" or "Unhealthy"
```

#### `getHealthColor(healthData)`
Get status color.

```javascript
const color = healthService.getHealthColor()
// Returns: color code
```

#### `getHealthEmoji(healthData)`
Get status emoji.

```javascript
const emoji = healthService.getHealthEmoji()
// Returns: "🟢" or "🔴" or "⚪"
```

---

## Usage Examples

### React Component Example

```jsx
import { useEffect, useState } from 'react'
import { checkCompleteHealth, pollHealthStatus } from '@/api/health'

function HealthMonitor() {
  const [health, setHealth] = useState(null)

  useEffect(() => {
    // Start polling every 30 seconds
    const intervalId = pollHealthStatus(setHealth, 30000)

    return () => {
      clearInterval(intervalId)
    }
  }, [])

  if (!health) return <div>Checking health...</div>

  return (
    <div>
      <h2>System Status</h2>
      <p>Status: {health.healthy ? '✓ Healthy' : '✗ Unhealthy'}</p>
      <p>Response Time: {health.responseTime}ms</p>
      <pre>{JSON.stringify(health, null, 2)}</pre>
    </div>
  )
}

export default HealthMonitor
```

### Using Health Service

```jsx
import { useEffect, useState } from 'react'
import { healthService } from '@/services/healthService'

function HealthStatus() {
  const [health, setHealth] = useState(null)

  useEffect(() => {
    // Start polling
    healthService.startPolling(30000)

    // Subscribe to updates
    const unsubscribe = healthService.subscribe(setHealth)

    return () => {
      unsubscribe()
      healthService.stopPolling()
    }
  }, [])

  if (!health) return <div>Loading...</div>

  const emoji = healthService.getHealthEmoji(health)
  const color = healthService.getHealthColor(health)

  return (
    <div style={{ color }}>
      <h2>{emoji} {healthService.getHealthText(health)}</h2>
      <p>Response Time: {health.responseTime}ms</p>
    </div>
  )
}

export default HealthStatus
```

### Manual Health Check

```javascript
// One-time health check
const health = await checkCompleteHealth()
console.log('System is', health.healthy ? 'healthy' : 'unhealthy')
```

---

## Response Status Codes

| Status | Meaning | Action |
|--------|---------|--------|
| 200 | OK - Service is healthy | Continue normally |
| 503 | Service Unavailable | Retry or failover |
| 500 | Server Error | Log and alert |
| Timeout | No response | Mark as unhealthy |

---

## Health Status Values

### Overall Status
- `healthy` - All systems operational
- `degraded` - Some issues but functional (future)
- `unhealthy` - Critical issues (future)

### Check Status
- `pass` - Check passed
- `warn` - Warning, monitor this
- `fail` - Check failed

---

## Performance SLAs

| Endpoint | Target | Maximum |
|----------|--------|---------|
| `/health` | < 10ms | 50ms |
| `/api/health` | < 50ms | 200ms |
| `/api/status` | < 20ms | 100ms |

---

## Error Handling

### Client-Side Error Handling

```javascript
try {
  const health = await checkCompleteHealth()
  
  if (!health.healthy) {
    console.warn('System unhealthy:', health.failureReasons)
  }
} catch (error) {
  console.error('Health check failed:', error)
  // Handle error (show notification, etc.)
}
```

### Common Errors

```
Network Error
├─ Check server is running
├─ Check network connectivity
└─ Check CORS configuration

Timeout Error
├─ Server is under heavy load
├─ Network latency issues
└─ Server is unresponsive

Invalid Response
├─ Check response format
├─ Verify endpoints exist
└─ Check API documentation
```

---

## Testing the APIs

### Using curl

```bash
# Simple health
curl http://localhost:5173/health

# Detailed metrics
curl http://localhost:5173/api/health | jq

# API status
curl http://localhost:5173/api/status

# With custom headers
curl -H "Accept: application/json" http://localhost:5173/api/health

# With timeout
curl --max-time 5 http://localhost:5173/api/health
```

### Using JavaScript

```javascript
// Fetch health
fetch('/health').then(r => r.text()).then(console.log)

// Fetch metrics
fetch('/api/health').then(r => r.json()).then(console.log)

// Fetch status
fetch('/api/status').then(r => r.json()).then(console.log)
```

### Using Browser Console

```javascript
// Check health
await fetch('/health').then(r => r.text())

// Check metrics
await fetch('/api/health').then(r => r.json())

// Check status
await fetch('/api/status').then(r => r.json())
```

---

## Production Deployment

### Docker Configuration

The health endpoints work automatically in Docker:

```dockerfile
# Health check in Dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD curl -f http://localhost/health || exit 1
```

### Nginx Configuration

```nginx
server {
  listen 80;
  
  # Health endpoint - no caching
  location /health {
    access_log off;
    proxy_pass http://backend:3000/health;
    expires -1;
  }
  
  # API health endpoint
  location /api/health {
    access_log off;
    proxy_pass http://backend:3000/api/health;
    expires -1;
  }
  
  # API status endpoint
  location /api/status {
    proxy_pass http://backend:3000/api/status;
    expires 10s;
  }
}
```

### Kubernetes Configuration

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app

spec:
  containers:
  - name: app
    image: app:latest
    
    readinessProbe:
      httpGet:
        path: /health
        port: 80
      initialDelaySeconds: 10
      periodSeconds: 10
      timeoutSeconds: 5
      failureThreshold: 3
    
    livenessProbe:
      httpGet:
        path: /api/health
        port: 80
      initialDelaySeconds: 30
      periodSeconds: 30
      timeoutSeconds: 10
      failureThreshold: 3
```

---

## Monitoring Integration

### Prometheus

```yaml
scrape_configs:
  - job_name: 'app'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/api/health'
    scrape_interval: 30s
```

### Grafana

Display health data from `/api/health` endpoint in custom dashboard.

### DataDog

```python
import requests

response = requests.get('http://localhost:3000/api/health')
metrics = response.json()
# Send to DataDog
```

---

## Security Considerations

### CORS

Health endpoints are accessible from all origins by default:

```javascript
// Add authentication if needed
fetch('/api/health', {
  headers: {
    'Authorization': 'Bearer YOUR_TOKEN'
  }
})
```

### Rate Limiting

Consider adding rate limiting in production:

```nginx
limit_req_zone $binary_remote_addr zone=health:10m rate=10r/s;
limit_req zone=health burst=20;
```

### Sensitive Data

Don't expose sensitive information in health responses:

```javascript
// ✗ Don't do this
{ credentials: 'your-secret-key' }

// ✓ Do this
{ status: 'healthy' }
```

---

## Troubleshooting

### Endpoints Not Responding

```bash
# Check if server is running
ps aux | grep node

# Check port
netstat -tuln | grep 3000

# Test locally
curl localhost:3000/health
```

### CORS Issues

```javascript
// Allow credentials if needed
fetch('/api/health', {
  credentials: 'include'
})
```

### Timeout Issues

```bash
# Increase timeout
curl --max-time 10 http://localhost:5173/api/health

# Or in code
fetch('/api/health', { signal: AbortSignal.timeout(10000) })
```

---

## Related Documentation

- [HEALTH_CHECK.md](./HEALTH_CHECK.md) - Frontend health check
- [HEALTH_CHECK_GUIDE.md](./HEALTH_CHECK_GUIDE.md) - Setup guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment

---

**Last Updated**: December 18, 2024
**Version**: 1.0.0
**Status**: ✅ Production Ready
