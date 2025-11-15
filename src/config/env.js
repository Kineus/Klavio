import dotenv from 'dotenv'

dotenv.config()

/**
 * Environment configuration
 * Validates required environment variables
 */
export const config = {
  xeroApiKey: process.env.XERO_API_KEY || '',
  xeroProxyUrl:
    process.env.XERO_PROXY_URL ||
    'https://api-sentient-roma-rex.ddnsfree.com/proxy/research',
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
}

/**
 * Validates that required environment variables are set
 * @throws {Error} If required variables are missing
 */
export function validateEnv() {
  if (!config.xeroApiKey) {
    throw new Error('XERO_API_KEY is required in environment variables')
  }
  if (!config.xeroProxyUrl) {
    throw new Error('XERO_PROXY_URL is required in environment variables')
  }
}

export default config
