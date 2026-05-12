import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { apiLimiter } from '../../middleware/rateLimiter.js'
import * as usageController from './usage.controller.js'

const router = express.Router()

router.use(authenticate, apiLimiter)

router.get('/stats', usageController.getUsageStats)

export default router
