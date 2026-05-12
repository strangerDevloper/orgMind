import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { validateRequest } from '../../middleware/validateRequest.js'
import { aiLimiter } from '../../middleware/rateLimiter.js'
import * as aiController from './ai.controller.js'
import * as aiValidator from './ai.validator.js'

const router = express.Router()

router.use(authenticate, aiLimiter)

// POST /api/ai/chat   — orgId, agentInstanceId, message in body
router.post('/chat',      validateRequest(aiValidator.chatSchema),      aiController.chat)

// POST /api/ai/broadcast — orgId, message in body
router.post('/broadcast', validateRequest(aiValidator.broadcastSchema), aiController.broadcast)

export default router
