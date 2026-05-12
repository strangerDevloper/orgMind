import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { apiLimiter } from '../../middleware/rateLimiter.js'
import * as billingController from './billing.controller.js'

const router = express.Router()

router.post('/webhook', express.raw({ type: 'application/json' }), billingController.webhook)

router.post('/checkout', authenticate, apiLimiter, billingController.createCheckoutSession)

router.post('/portal', authenticate, apiLimiter, billingController.createPortalSession)

export default router
