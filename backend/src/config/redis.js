import Redis from 'ioredis'
import { config } from './env.js'

const redis = new Redis(config.REDIS_URL, {
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000)
    return delay
  },
  maxRetriesPerRequest: null,
  enableReadyCheck: false
})

redis.on('error', (err) => {
  console.error('Redis connection error:', err)
})

redis.on('connect', () => {
  console.log('Redis connected')
})

export default redis
