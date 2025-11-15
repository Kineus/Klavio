import { config } from '../config/env.js'
import { formatMessage } from '../utils/formatMessages.js'

/**
 * Xero API Service
 * Handles all interactions with the Xero AI API (ROMA-powered)
 */
class XeroService {
  constructor() {
    this.apiKey = config.xeroApiKey
    this.proxyUrl = config.xeroProxyUrl
  }

  /**
   * Makes a request to the Xero API research endpoint
   * @param {string} topicString - The formatted topic string (e.g., "[ROLE]: CONTENT")
   * @returns {Promise<string>} The API response content
   * @throws {Error} If the API call fails
   */
  async callXero(topicString) {
    if (!topicString || typeof topicString !== 'string') {
      throw new Error('Topic string is required and must be a string')
    }

    if (!this.apiKey) {
      throw new Error('XERO_API_KEY is not configured')
    }

    try {
      const response = await fetch(this.proxyUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topicString,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(
          `Xero API error (${response.status}): ${
            errorText || response.statusText
          }`
        )
      }

      const data = await response.json()

      // Handle different response formats
      if (typeof data === 'string') {
        return data
      }
      if (data.content) {
        return data.content
      }
      if (data.response) {
        return data.response
      }
      if (data.result) {
        return data.result
      }

      // If response is an object, stringify it
      return JSON.stringify(data, null, 2)
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Xero API call failed: ${error.message}`)
      }
      throw new Error(`Xero API call failed: ${String(error)}`)
    }
  }

  /**
   * Health check for Xero API
   * Tests connectivity and authentication
   * @returns {Promise<{status: string, message: string}>}
   */
  async healthCheck() {
    try {
      const testMessage = formatMessage('system', 'Health check')
      await this.callXero(testMessage)
      return {
        status: 'healthy',
        message: 'Xero API is accessible and authenticated',
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        message: error.message || 'Xero API health check failed',
      }
    }
  }
}

// Export singleton instance
export default new XeroService()
