/**
 * Health Check API Module
 * Provides methods to fetch health status from both frontend and backend
 */

/**
 * Fetch simple health status
 * @returns {Promise<boolean>} true if healthy, false if not
 */
export const checkHealthSimple = async () => {
  try {
    const response = await fetch('/health', {
      method: 'GET',
      headers: {
        'Accept': 'text/plain'
      }
    })
    return response.ok && (await response.text()) === 'ok'
  } catch (error) {
    console.error('Health check error:', error)
    return false
  }
}

/**
 * Fetch detailed health metrics from API
 * @returns {Promise<Object>} health data or error
 */
export const fetchHealthMetrics = async () => {
  try {
    const response = await fetch('/api/health', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      data: data
    }
  } catch (error) {
    console.error('Failed to fetch health metrics:', error)
    return {
      success: false,
      error: error.message,
      data: null
    }
  }
}

/**
 * Fetch API status
 * @returns {Promise<Object>} status data or error
 */
export const fetchApiStatus = async () => {
  try {
    const response = await fetch('/api/status', {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      data: data
    }
  } catch (error) {
    console.error('Failed to fetch API status:', error)
    return {
      success: false,
      error: error.message,
      data: null
    }
  }
}

/**
 * Combined health check - checks all health endpoints
 * @returns {Promise<Object>} comprehensive health status
 */
export const checkCompleteHealth = async () => {
  const startTime = performance.now()

  try {
    // Check simple health
    const simpleHealthOk = await checkHealthSimple()

    // Fetch detailed metrics
    const metricsResponse = await fetchHealthMetrics()

    // Fetch API status
    const apiStatusResponse = await fetchApiStatus()

    const responseTime = performance.now() - startTime

    return {
      timestamp: new Date().toISOString(),
      responseTime: `${responseTime.toFixed(2)}ms`,
      endpoints: {
        simple: {
          status: simpleHealthOk ? 'ok' : 'down',
          url: '/health'
        },
        metrics: {
          status: metricsResponse.success ? 'ok' : 'error',
          url: '/api/health',
          error: metricsResponse.error || null
        },
        status: {
          status: apiStatusResponse.success ? 'ok' : 'error',
          url: '/api/status',
          error: apiStatusResponse.error || null
        }
      },
      data: {
        metrics: metricsResponse.data,
        status: apiStatusResponse.data
      },
      healthy: simpleHealthOk && metricsResponse.success && apiStatusResponse.success
    }
  } catch (error) {
    return {
      timestamp: new Date().toISOString(),
      responseTime: `${(performance.now() - startTime).toFixed(2)}ms`,
      healthy: false,
      error: error.message
    }
  }
}

/**
 * Poll health status at regular intervals
 * @param {Function} callback - called with health status
 * @param {number} interval - polling interval in ms (default 30000)
 * @returns {number} interval ID for clearing later
 */
export const pollHealthStatus = (callback, interval = 30000) => {
  // Call immediately
  checkCompleteHealth().then(callback)

  // Then poll at interval
  return setInterval(async () => {
    const health = await checkCompleteHealth()
    callback(health)
  }, interval)
}

/**
 * Stop polling health status
 * @param {number} intervalId - interval ID from pollHealthStatus
 */
export const stopPollingHealthStatus = (intervalId) => {
  if (intervalId) {
    clearInterval(intervalId)
  }
}

/**
 * Get formatted health status string
 * @param {Object} healthData - health data from checkCompleteHealth
 * @returns {string} formatted status
 */
export const getHealthStatusString = (healthData) => {
  if (!healthData.healthy) {
    return '🔴 Unhealthy'
  }
  return '🟢 Healthy'
}

/**
 * Get health color for UI
 * @param {Object} healthData - health data from checkCompleteHealth
 * @returns {string} color code
 */
export const getHealthColor = (healthData) => {
  if (!healthData.healthy) {
    return '#ef4444' // red
  }
  return '#10b981' // green
}

export default {
  checkHealthSimple,
  fetchHealthMetrics,
  fetchApiStatus,
  checkCompleteHealth,
  pollHealthStatus,
  stopPollingHealthStatus,
  getHealthStatusString,
  getHealthColor
}
