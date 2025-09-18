import express from 'express'
import redisClient from '../services/redisService.js'

const router = express.Router()

// Get chat history for session
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params
    
    const sessionData = await redisClient.get(`session:${sessionId}`)
    
    if (!sessionData) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'Session does not exist or has expired'
      })
    }
    
    const session = JSON.parse(sessionData)
    
    res.json({
      sessionId,
      messages: session.messages,
      messageCount: session.messages.length
    })
  } catch (error) {
    console.error('Error fetching chat history:', error)
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch chat history'
    })
  }
})

// Reset session (clear history)
router.post('/reset/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params
    
    // Check if session exists
    const sessionData = await redisClient.get(`session:${sessionId}`)
    if (!sessionData) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'Session does not exist or has expired'
      })
    }
    
    // Reset session messages
    const session = JSON.parse(sessionData)
    session.messages = []
    session.resetAt = new Date().toISOString()
    
    // Update session in Redis
    await redisClient.setex(
      `session:${sessionId}`,
      7 * 24 * 60 * 60, // 7 days
      JSON.stringify(session)
    )
    
    console.log(`🔄 Reset session: ${sessionId}`)
    
    res.json({
      message: 'Session reset successfully',
      sessionId
    })
  } catch (error) {
    console.error('Error resetting session:', error)
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to reset session'
    })
  }
})

export default router