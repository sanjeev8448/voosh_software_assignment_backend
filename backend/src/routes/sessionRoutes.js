import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import redisClient from '../services/redisService.js'

const router = express.Router()

// Create new session
router.post('/session', async (req, res) => {
  try {
    const sessionId = uuidv4()
    
    // Initialize session in Redis with TTL (7 days)
    const sessionData = {
      id: sessionId,
      createdAt: new Date().toISOString(),
      messages: []
    }
    
    await redisClient.setex(
      `session:${sessionId}`,
      7 * 24 * 60 * 60, // 7 days in seconds
      JSON.stringify(sessionData)
    )
    
    console.log(`📝 Created new session: ${sessionId}`)
    
    res.status(201).json({
      sessionId,
      message: 'Session created successfully'
    })
  } catch (error) {
    console.error('Error creating session:', error)
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create session'
    })
  }
})

// Get session info
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params
    
    const sessionData = await redisClient.get(`session:${sessionId}`)
    
    if (!sessionData) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'The specified session does not exist or has expired'
      })
    }
    
    const session = JSON.parse(sessionData)
    
    res.json({
      sessionId: session.id,
      createdAt: session.createdAt,
      messageCount: session.messages.length
    })
  } catch (error) {
    console.error('Error fetching session:', error)
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch session'
    })
  }
})

export default router