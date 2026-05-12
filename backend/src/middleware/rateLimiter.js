import rateLimit from 'express-rate-limit'
import RedisStore from 'rate-limit-redis'
import redis from '../config/redis.js'

export const authLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:auth:'
  }),
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'too_many_requests' },
  standardHeaders: false,
  legacyHeaders: false
})

export const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:api:'
  }),
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'too_many_requests' },
  standardHeaders: false,
  legacyHeaders: false
})

export const aiLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:ai:'
  }),
  windowMs: 60 * 1000,
  max: 20,
  message: { error: 'too_many_requests' },
  standardHeaders: false,
  legacyHeaders: false
})
