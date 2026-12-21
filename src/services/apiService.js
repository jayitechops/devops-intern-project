/**
 * API Service
 * Provides methods to interact with backend API
 */

const API_BASE_URL = process.env.VITE_API_URL || '/app'

class APIService {
  constructor() {
    this.baseURL = API_BASE_URL
    this.timeout = 10000
  }

  /**
   * Make HTTP request
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          status: response.status,
          message: response.statusText
        }))
        throw new Error(error.message || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  }

  // ===== FEATURES =====

  /**
   * Get all features
   */
  async getFeatures() {
    return this.request('/features')
  }

  /**
   * Get single feature
   */
  async getFeature(id) {
    return this.request(`/features/${id}`)
  }

  /**
   * Create feature
   */
  async createFeature(data) {
    return this.request('/features', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  /**
   * Update feature
   */
  async updateFeature(id, data) {
    return this.request(`/features/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  /**
   * Delete feature
   */
  async deleteFeature(id) {
    return this.request(`/features/${id}`, {
      method: 'DELETE'
    })
  }

  // ===== STATS =====

  /**
   * Get application stats
   */
  async getStats() {
    return this.request('/stats')
  }

  // ===== CONFIGURATION =====

  /**
   * Get application configuration
   */
  async getConfig() {
    return this.request('/config')
  }

  // ===== MESSAGES =====

  /**
   * Submit contact message
   */
  async submitMessage(data) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  /**
   * Get all messages (admin)
   */
  async getMessages() {
    return this.request('/messages')
  }

  /**
   * Delete message (admin)
   */
  async deleteMessage(id) {
    return this.request(`/messages/${id}`, {
      method: 'DELETE'
    })
  }
}

// User API Service
class UserAPIService {
  constructor() {
    this.baseURL = '/users'
    this.timeout = 10000
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          status: response.status,
          message: response.statusText
        }))
        throw new Error(error.message || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  }

  /**
   * Get all users
   */
  async getUsers(page = 1, limit = 10) {
    return this.request(`/?page=${page}&limit=${limit}`)
  }

  /**
   * Get single user
   */
  async getUser(id) {
    return this.request(`/${id}`)
  }

  /**
   * Create user
   */
  async createUser(data) {
    return this.request('/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  /**
   * Update user
   */
  async updateUser(id, data) {
    return this.request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  /**
   * Delete user
   */
  async deleteUser(id) {
    return this.request(`/${id}`, {
      method: 'DELETE'
    })
  }

  /**
   * Search users
   */
  async searchUsers(query) {
    return this.request(`/search/${encodeURIComponent(query)}`)
  }
}

// Export singleton instances
export const appAPI = new APIService()
export const userAPI = new UserAPIService()

export default { appAPI, userAPI }
