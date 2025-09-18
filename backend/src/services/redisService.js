import Redis from 'ioredis'

const redisClient = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: process.env.REDIS_DB || 0,
  retryDelayOnFailover: 100,
  enableReadyCheck: true,
  maxRetriesPerRequest: 3,
  lazyConnect: true
})

// Connection event handlers
redisClient.on('connect', () => {
  console.log('🔴 Redis client connected')
})

redisClient.on('ready', () => {
  console.log('🔴 Redis client ready')
})

redisClient.on('error', (err) => {
  console.error('🔴 Redis client error:', err)
})

redisClient.on('close', () => {
  console.log('🔴 Redis client disconnected')
})

export default redisClient