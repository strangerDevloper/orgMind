import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'missing_token' })
  }

  const token = authHeader.slice(7)

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET)
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      plan: decoded.plan
    }
    next()
  } catch (err) {
    return res.status(401).json({ error: 'invalid_token' })
  }
}
