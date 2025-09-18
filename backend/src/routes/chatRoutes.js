import express from 'express'
import redisClient from '../services/redisService.js'
import qdrantService from '../services/qdrantService.js'
import geminiService from '../services/geminiService.js'

const router = express.Router()

// Send message and get response
router.post('/chat', async (req, res) => {
  try {
    const { sessionId, message } = req.body
    
    if (!sessionId || !message) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'sessionId and message are required'
      })
    }
    
    // Get session from Redis
    const sessionData = await redisClient.get(`session:${sessionId}`)
    if (!sessionData) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'Session does not exist or has expired'
      })
    }
    
    const session = JSON.parse(sessionData)
    
    // Add user message to session
    const userMessage = {
      id: Date.now(),
      text: message,
      isUser: true,
      timestamp: new Date().toISOString()
    }
    session.messages.push(userMessage)
    
    console.log(`💬 Processing message for session ${sessionId}: "${message}"`)
    
    // Search for relevant passages in Qdrant
    const searchResults = await qdrantService.searchSimilar(message, 5)
    
    // Generate response using Gemini API
    const botResponse = await geminiService.generateResponse(message, searchResults)
    
    // Add bot message to session
    const botMessage = {
      id: Date.now() + 1,
      text: botResponse.answer,
      isUser: false,
      timestamp: new Date().toISOString(),
      sources: searchResults.map(result => ({
        content: result.payload.content,
        score: result.score,
        title: result.payload.title || 'News Article'
      }))
    }
    session.messages.push(botMessage)
    
    // Update session in Redis
    await redisClient.setex(
      `session:${sessionId}`,
      7 * 24 * 60 * 60, // 7 days
      JSON.stringify(session)
    )
    
    // Cache the query for performance (1 hour TTL)
    const cacheKey = `query:${Buffer.from(message).toString('base64')}`
    await redisClient.setex(
      cacheKey,
      60 * 60, // 1 hour
      JSON.stringify({
        answer: botResponse.answer,
        sources: botMessage.sources,
        timestamp: new Date().toISOString()
      })
    )
    
    console.log(`✅ Generated response for session ${sessionId}`)
    
    res.json({
      answer: botResponse.answer,
      sources: botMessage.sources,
      sessionId
    })
    
  } catch (error) {
    console.error('Error processing chat message:', error)
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to process message'
    })
  }
})

export default router