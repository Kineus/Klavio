import express from 'express'
import cors from 'cors'
import { config, validateEnv } from './config/env.js'
import expanderRoutes from './routes/expander.route.js'
import xeroService from './services/xero.service.js'

// Validate environment variables on startup
try {
  validateEnv()
} catch (error) {
  console.error('Environment validation failed:', error.message)
  process.exit(1)
}

const app = express()

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const xeroHealth = await xeroService.healthCheck()
    return res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      xero: xeroHealth,
    })
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message,
    })
  }
})

// API routes
app.use('/api', expanderRoutes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Idea Expander API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      expand: 'POST /api/expand',
    },
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  })
})

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({
    error: 'Internal server error',
    message:
      config.nodeEnv === 'development'
        ? err.message
        : 'An unexpected error occurred',
  })
})

// Start server
const PORT = config.port
app.listen(PORT, () => {
  console.log(`🚀 Idea Expander API server running on port ${PORT}`)
  console.log(`📡 Environment: ${config.nodeEnv}`)
  console.log(`🔗 Health check: http://localhost:${PORT}/health`)
  console.log(`📝 Expand endpoint: POST http://localhost:${PORT}/api/expand`)
})

export default app
