import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { apiLimiter } from '../../middleware/rateLimiter.js'
import * as onboardingController from './onboarding.controller.js'

const router = express.Router()

router.use(authenticate, apiLimiter)

router.post('/suggestions', onboardingController.getSuggestedAgents)

export default router
