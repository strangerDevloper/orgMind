import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { validateRequest } from '../../middleware/validateRequest.js'
import { apiLimiter } from '../../middleware/rateLimiter.js'
import * as agentsController from './agents.controller.js'
import * as agentsValidator from './agents.validator.js'

const router = express.Router()

router.use(authenticate, apiLimiter)

router.post(
  '/:orgId/agents',
  validateRequest(agentsValidator.createAgentSchema),
  agentsController.createAgent
)

router.get('/:orgId/agents', agentsController.getAgents)

router.get('/:orgId/agents/:agentId', agentsController.getAgent)

router.patch(
  '/:orgId/agents/:agentId',
  validateRequest(agentsValidator.updateAgentSchema),
  agentsController.updateAgent
)

router.delete('/:orgId/agents/:agentId', agentsController.deleteAgent)

export default router
