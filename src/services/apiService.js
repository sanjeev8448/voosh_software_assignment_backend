import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

const apiService = {
  async createSession() {
    try {
      const response = await api.post('/session')
      return response.data
    } catch (error) {
      console.error('Error creating session:', error)
      throw new Error('Failed to create session')
    }
  },

  async sendMessage(sessionId, message) {
    try {
      const response = await api.post('/chat', {
        sessionId,
        message
      })
      return response.data
    } catch (error) {
      console.error('Error sending message:', error)
      throw new Error('Failed to send message')
    }
  },

  async getChatHistory(sessionId) {
    try {
      const response = await api.get(`/history/${sessionId}`)
      return response.data.messages || []
    } catch (error) {
      console.error('Error fetching chat history:', error)
      return []
    }
  },

  async resetSession(sessionId) {
    try {
      await api.post(`/reset/${sessionId}`)
    } catch (error) {
      console.error('Error resetting session:', error)
      throw new Error('Failed to reset session')
    }
  }
}

export default apiService