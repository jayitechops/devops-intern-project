# Health Check Endpoint Documentation

## Overview

This project includes a comprehensive health check system with both API endpoints and a visual dashboard. The health check system is designed for:
- **Docker container health monitoring**
- **Kubernetes readiness/liveness probes**
- **Load balancer health checks**
- **System monitoring and alerting**
- **DevOps visibility and debugging**

---

## Health Check Endpoints

### 1. Simple Health Endpoint (Docker)

**Endpoint**: `GET /health`

**Response Type**: `text/plain`

**Status Code**: `200 OK`

**Response Body**:
```
ok
```

**Purpose**: Used by Docker health checks and simple monitoring systems. Returns minimal response for fast checks.

**Docker Example**:
```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
  CMD curl -f http://localhost/health || exit 1
```

**Usage**:
```bash
curl http://localhost/health
# Output: ok
```

---

### 2. JSON Health API Endpoint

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
    "frontend": {
      "status": "healthy"
    },
    "backend": {
      "status": "healthy",
      "responseTime": "1ms"
    },
    "system": {
      "status": "healthy"
    }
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

**Usage**:
```bash
curl http://localhost/api/health | jq
```

---

### 3. Visual Health Dashboard

**URL**: `http://localhost/health`

**Type**: Interactive web page

**Features**:
- Real-time system status monitoring
- Service status indicators
- Performance metrics
- Detailed health checks
- JSON response viewer
- Auto-refresh every 30 seconds

**Checks Performed**:
1. Frontend Response Time
2. API Endpoint Availability
3. Page Load Time
4. Memory Usage
5. Network Resources

---

## Status Indicators

### Overall Status Values

| Status | Color | Meaning |
|--------|-------|---------|
| `healthy` | 🟢 Green | All systems operational |
| `degraded` | 🟡 Yellow | Some issues but functional |
| `unhealthy` | 🔴 Red | Critical issues detected |

### Check Status Values

| Status | Icon | Meaning |
|--------|------|---------|
| `pass` | ✓ | Check passed successfully |
| `warn` | ⚠ | Warning, monitor this |
| `fail` | ✗ | Check failed, requires attention |

---

## Metrics Provided

### Response Time
- **Frontend Response**: Time to receive initial HTML
- **API Response**: Time to receive JSON response
- **Page Load Time**: Complete page load duration

### Memory Usage
- **Heap Used**: JavaScript memory currently in use
- **Heap Total**: Total JavaScript memory available
- **RSS**: Resident Set Size (total memory used by process)

### System Metrics
- **CPU Count**: Number of CPU cores available
- **Total Memory**: Total system memory
- **Free Memory**: Available system memory

### Resource Counts
- **Network Resources**: Number of loaded assets
- **Requests/Second**: Resources loaded per second

---

## Integration Examples

### Docker Health Check

```dockerfile
FROM node:26-alpine

WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:latest
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
  CMD curl -f http://localhost/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
```

### Kubernetes Probe

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: devops-app
spec:
  containers:
  - name: app
    image: devops-intern:latest
    
    # Readiness probe
    readinessProbe:
      httpGet:
        path: /health
        port: 80
      initialDelaySeconds: 10
      periodSeconds: 10
      timeoutSeconds: 5
      failureThreshold: 3
    
    # Liveness probe
    livenessProbe:
      httpGet:
        path: /api/health
        port: 80
      initialDelaySeconds: 30
      periodSeconds: 30
      timeoutSeconds: 10
      failureThreshold: 3
```

### AWS Load Balancer

```terraform
resource "aws_lb_target_group" "devops" {
  name     = "devops-tg"
  port     = 80
  protocol = "HTTP"
  vpc_id   = aws_vpc.main.id

  health_check {
    healthy_threshold   = 2
    unhealthy_threshold = 2
    timeout             = 5
    interval            = 30
    path                = "/health"
    matcher             = "200"
  }
}
```

### Prometheus Monitoring

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'devops-app'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/api/health'
    scrape_interval: 30s
```

### Uptime Monitoring

```bash
#!/bin/bash
# Simple monitoring script

HEALTH_URL="http://localhost/health"
THRESHOLD=3  # Alert after 3 failures

FAIL_COUNT=0

while true; do
  if curl -sf "$HEALTH_URL" > /dev/null; then
    FAIL_COUNT=0
    echo "✓ Health check passed - $(date)"
  else
    FAIL_COUNT=$((FAIL_COUNT + 1))
    echo "✗ Health check failed - $(date)"
    
    if [ $FAIL_COUNT -ge $THRESHOLD ]; then
      echo "ALERT: Service appears to be down!"
      # Send alert (email, Slack, PagerDuty, etc.)
    fi
  fi
  
  sleep 30
done
```

---

## Testing the Health Check

### Local Testing

```bash
# 1. Start development server
npm run dev

# 2. Test simple health endpoint
curl http://localhost:5173/health

# 3. Test JSON endpoint
curl http://localhost:5173/api/health | jq

# 4. Visit dashboard
open http://localhost:5173/health
```

### Production Testing

```bash
# 1. Build Docker image
docker build -t devops-intern:latest .

# 2. Run container
docker run -d -p 80:80 --name devops-con devops-intern:latest

# 3. Test health
curl http://localhost/health
curl http://localhost/api/health | jq

# 4. Monitor container health
docker inspect devops-con | grep -A 10 "Health"

# 5. Check logs
docker logs devops-con
```

### Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 10 http://localhost/health

# Using wrk
wrk -t4 -c10 -d30s http://localhost/health

# Using hey
hey -n 1000 -c 10 http://localhost/health
```

---

## Response Time SLAs

| Endpoint | Target | Maximum |
|----------|--------|---------|
| `/health` | < 10ms | 50ms |
| `/api/health` | < 50ms | 200ms |
| `/health` (page) | < 2s | 5s |

---

## Error Scenarios

### Service Unavailable

**Response**: `503 Service Unavailable`

```json
{
  "status": "unhealthy",
  "message": "Service is unavailable",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

### High Memory Usage

**Status**: `degraded`

```json
{
  "checks": [
    {
      "name": "Memory Usage",
      "status": "warn",
      "value": "85.5%",
      "recommendation": "Consider scaling up or optimizing memory usage"
    }
  ]
}
```

### Connection Timeout

**Response**: No response or timeout error

**Action**: Container is likely hung or under heavy load

---

## Best Practices

### For DevOps Teams

1. **Set appropriate health check intervals**
   - Readiness probe: 10-30 seconds
   - Liveness probe: 30-60 seconds
   - Avoid too frequent checks (increases load)

2. **Configure failure thresholds**
   - Failure threshold: 2-3 consecutive failures
   - Success threshold: 1 consecutive success
   - Prevents flapping between healthy/unhealthy

3. **Monitor health check metrics**
   - Track response times
   - Alert on degraded status
   - Monitor from multiple locations

4. **Use appropriate endpoints**
   - Simple `/health` for Docker and fast checks
   - Detailed `/api/health` for monitoring systems
   - Dashboard `/health` for manual verification

### For Developers

1. **Keep health checks fast**
   - Avoid expensive operations
   - Cache results when possible
   - Return quickly (< 100ms)

2. **Provide detailed metrics**
   - Include system information
   - Track uptime and response times
   - Log check failures

3. **Handle edge cases**
   - Graceful degradation
   - Partial failures don't mark service as down
   - Recovery indicators

4. **Test thoroughly**
   - Test under load
   - Test with slow network
   - Test with resource constraints

---

## Troubleshooting

### Health Check Always Fails

```bash
# 1. Check if service is running
docker ps | grep devops-con

# 2. Check logs for errors
docker logs devops-con

# 3. Test connectivity
curl -v http://localhost/health

# 4. Check port binding
netstat -tuln | grep 80

# 5. Inspect container
docker inspect devops-con
```

### High Response Time

```bash
# 1. Check system resources
docker stats devops-con

# 2. Check container logs for slow operations
docker logs -f devops-con

# 3. Measure directly
time curl http://localhost/health

# 4. Check network connectivity
ping localhost
```

### Intermittent Failures

```bash
# 1. Run multiple checks
for i in {1..10}; do curl http://localhost/health; done

# 2. Check under load
ab -n 1000 -c 50 http://localhost/health

# 3. Monitor resources during test
watch -n 1 'docker stats devops-con'

# 4. Increase failure threshold temporarily
# Update health check configuration
```

---

## Monitoring Dashboard Integration

### Grafana

```json
{
  "dashboard": {
    "title": "DevOps App Health",
    "panels": [
      {
        "title": "Service Status",
        "targets": [
          {
            "expr": "up{job='devops-app'}",
            "legendFormat": "Status"
          }
        ]
      },
      {
        "title": "Response Time",
        "targets": [
          {
            "expr": "rate(http_requests_duration_seconds_sum[5m])",
            "legendFormat": "Avg Response"
          }
        ]
      }
    ]
  }
}
```

### Datadog

```python
# Custom metric collection
import requests
from datadog import api

def collect_health():
    response = requests.get('http://localhost/api/health')
    data = response.json()
    
    api.Metric.send(
        metric='devops.app.status',
        points=[(int(data['timestamp']), 1 if data['status'] == 'healthy' else 0)],
        host='localhost'
    )
```

---

## Related Documentation

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment procedures
- [TESTING_AND_TROUBLESHOOTING.md](./TESTING_AND_TROUBLESHOOTING.md) - Testing guide
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture

---

## Support

For issues or questions about the health check system:

1. Check the [TESTING_AND_TROUBLESHOOTING.md](./TESTING_AND_TROUBLESHOOTING.md) guide
2. Review logs: `docker logs devops-con`
3. Test manually: `curl http://localhost/health`
4. Check the visual dashboard: `http://localhost/health`

---

**Last Updated**: December 17, 2024
**Health Check Version**: 1.0.0
