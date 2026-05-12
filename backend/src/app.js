import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { config } from './config/env.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRouter from './domains/auth/index.js'
import orgsRouter from './domains/orgs/index.js'
import agentsRouter from './domains/agents/index.js'
import aiRouter from './domains/ai/index.js'
import usageRouter from './domains/usage/index.js'
import activityRouter from './domains/activity/index.js'
import onboardingRouter from './domains/onboarding/index.js'
import billingRouter from './domains/billing/index.js'

const app = express()

// CORS — allow the frontend origin with credentials for httpOnly cookies
app.use(cors({
  origin: config.CLIENT_URL,
  credentials: true
}))

app.use(cookieParser())

// Raw body needed for Stripe webhook signature verification — skip JSON parsing for that route
app.use((req, res, next) => {
  if (req.originalUrl === '/api/billing/webhook') {
    express.raw({ type: 'application/json' })(req, res, next)
  } else {
    express.json()(req, res, next)
  }
})

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',       authRouter)
app.use('/api/orgs',       orgsRouter)
app.use('/api/orgs',       agentsRouter)   // nested: /api/orgs/:id/agents
app.use('/api/ai',         aiRouter)
app.use('/api/usage',      usageRouter)
app.use('/api/activity',   activityRouter)
app.use('/api/onboarding', onboardingRouter)
app.use('/api/billing',    billingRouter)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Global error handler (must be last)
app.use(errorHandler)

export default app
