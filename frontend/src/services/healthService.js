/**
 * Health Service
 * Handles all health check operations and state management
 */

class HealthService {
  constructor() {
    this.pollerId = null
    this.lastHealth = null
    this.listeners = []
  }

  /**
   * Subscribe to health updates
   * @param {Function} callback - called with health status
   * @returns {Function} unsubscribe function
   */
  subscribe(callback) {
    this.listeners.push(callback)
    // Call immediately with last known state if available
    if (this.lastHealth) {
      callback(this.lastHealth)
    }
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback)
    }
  }

  /**
   * Notify all listeners of health update
   */
  notifyListeners(healthData) {
    this.lastHealth = healthData
    this.listeners.forEach(cb => cb(healthData))
  }

  /**
   * Check simple health endpoint
   */
  async checkSimpleHealth() {
    try {
      const response = await fetch('/health', {
        method: 'GET',
        signal: AbortSignal.timeout(5000)
      })
      return response.ok && (await response.text()) === 'ok'
    } catch (error) {
      console.error('Simple health check failed:', error)
      return false
    }
  }

  /**
   * Check detailed health endpoint
   */
  async checkDetailedHealth() {
    try {
      const response = await fetch('/api/health', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      })
      if (!response.ok) return null
      return await response.json()
    } catch (error) {
      console.error('Detailed health check failed:', error)
      return null
    }
  }

  /**
   * Check API status endpoint
   */
  async checkApiStatus() {
    try {
      const response = await fetch('/api/status', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      })
      if (!response.ok) return null
      return await response.json()
    } catch (error) {
      console.error('API status check failed:', error)
      return null
    }
  }

  /**
   * Perform complete health check
   */
  async checkCompleteHealth() {
    const startTime = performance.now()

    const [simpleOk, detailed, status] = await Promise.all([
      this.checkSimpleHealth(),
      this.checkDetailedHealth(),
      this.checkApiStatus()
    ])

    const responseTime = performance.now() - startTime

    const healthData = {
      timestamp: new Date().toISOString(),
      responseTime: responseTime.toFixed(2),
      checks: {
        simple: { ok: simpleOk, endpoint: '/health' },
        detailed: { ok: !!detailed, endpoint: '/api/health' },
        status: { ok: !!status, endpoint: '/api/status' }
      },
      data: { detailed, status },
      healthy: simpleOk && !!detailed && !!status,
      failureReasons: []
    }

    // Add failure reasons
    if (!simpleOk) healthData.failureReasons.push('Simple health check failed')
    if (!detailed) healthData.failureReasons.push('Detailed health endpoint unavailable')
    if (!status) healthData.failureReasons.push('Status endpoint unavailable')

    this.notifyListeners(healthData)
    return healthData
  }

  /**
   * Start polling health status
   */
  startPolling(interval = 30000) {
    if (this.pollerId) return // Already polling

    // Check immediately
    this.checkCompleteHealth()

    // Then poll
    this.pollerId = setInterval(() => {
      this.checkCompleteHealth()
    }, interval)
  }

  /**
   * Stop polling health status
   */
  stopPolling() {
    if (this.pollerId) {
      clearInterval(this.pollerId)
      this.pollerId = null
    }
  }

  /**
   * Get current health status
   */
  getLastHealth() {
    return this.lastHealth
  }

  /**
   * Get health status as text
   */
  getHealthText(healthData = this.lastHealth) {
    if (!healthData) return 'Unknown'
    return healthData.healthy ? 'Healthy' : 'Unhealthy'
  }

  /**
   * Get health status color
   */
  getHealthColor(healthData = this.lastHealth) {
    if (!healthData) return '#6b7280'
    if (healthData.healthy) return '#10b981'
    return '#ef4444'
  }

  /**
   * Get health status emoji
   */
  getHealthEmoji(healthData = this.lastHealth) {
    if (!healthData) return '⚪'
    if (healthData.healthy) return '🟢'
    return '🔴'
  }
}

// Singleton instance
export const healthService = new HealthService()

export default healthService
