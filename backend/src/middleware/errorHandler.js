import { ZodError } from 'zod'

export function errorHandler(err, req, res, next) {
  console.error('Error:', err)

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'validation_error',
      details: err.errors
    })
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'invalid_token'
    })
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'token_expired'
    })
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'not_found'
    })
  }

  if (err.code === 'P2002') {
    return res.status(400).json({
      error: 'already_exists',
      message: `${err.meta?.target?.[0] || 'field'} already in use`
    })
  }

  if (err.code?.startsWith('P')) {
    return res.status(400).json({
      error: 'database_error',
      message: err.message
    })
  }

  return res.status(err.statusCode || 500).json({
    error: err.code || 'internal_error',
    message: err.message || 'An unexpected error occurred'
  })
}
