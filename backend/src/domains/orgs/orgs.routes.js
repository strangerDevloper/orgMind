import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { validateRequest } from '../../middleware/validateRequest.js'
import { apiLimiter } from '../../middleware/rateLimiter.js'
import * as orgsController from './orgs.controller.js'
import * as orgsValidator from './orgs.validator.js'

const router = express.Router()

router.use(authenticate, apiLimiter)

router.post('/', validateRequest(orgsValidator.createOrgSchema), orgsController.createOrg)

router.get('/', orgsController.getOrgs)

router.get('/:id', orgsController.getOrg)

router.patch('/:id', validateRequest(orgsValidator.updateOrgSchema), orgsController.updateOrg)

router.delete('/:id', orgsController.deleteOrg)

export default router
