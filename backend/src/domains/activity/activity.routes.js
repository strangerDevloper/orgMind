import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { apiLimiter } from '../../middleware/rateLimiter.js'
import * as activityController from './activity.controller.js'

const router = express.Router()

router.use(authenticate, apiLimiter)

// GET /api/activity/:orgId
router.get('/:orgId', activityController.getActivities)

export default router
