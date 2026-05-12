import express from 'express'
import { authenticate } from '../../middleware/authenticate.js'
import { validateRequest } from '../../middleware/validateRequest.js'
import { authLimiter } from '../../middleware/rateLimiter.js'
import * as authController from './auth.controller.js'
import * as authValidator from './auth.validator.js'

const router = express.Router()

router.post(
  '/register',
  authLimiter,
  validateRequest(authValidator.registerSchema),
  authController.register
)

router.post(
  '/login',
  authLimiter,
  validateRequest(authValidator.loginSchema),
  authController.login
)

router.post('/refresh', authController.refresh)

router.post('/logout', authenticate, authController.logout)

router.get('/me', authenticate, authController.me)

export default router
