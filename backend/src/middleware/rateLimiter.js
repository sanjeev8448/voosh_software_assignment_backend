import { RateLimiterRedis } from 'rate-limiter-flexible'
import redisClient from '../services/redisService.js'

// Rate limiter configuration
const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'rl_api',
  points: 100, // Number of requests
  duration: 60, // Per 60 seconds (1 minute)
  blockDuration: 60, // Block for 60 seconds if limit exceeded
})

const rateLimiterMiddleware = async (req, res, next) => {
  try {
    const key = req.ip || 'unknown'
    await rateLimiter.consume(key)
    next()
  } catch (rejRes) {
    const msBeforeNext = Math.round(rejRes.msBeforeNext) || 1000
    
    res.set('Retry-After', Math.round(msBeforeNext / 1000))
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.',
      retryAfter: msBeforeNext
    })
  }
}

export default rateLimiterMiddleware