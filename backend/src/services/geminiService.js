import axios from 'axios'

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta'
  }

  async generateResponse(query, searchResults) {
    try {
      if (!this.apiKey) {
        console.warn('⚠️  Gemini API key not configured, using mock response')
        return this.generateMockResponse(query, searchResults)
      }

      // Prepare context from search results
      const context = searchResults.map(result => 
        `Title: ${result.payload.title}\nContent: ${result.payload.content}`
      ).join('\n\n')

      const prompt = `
You are a helpful news assistant. Based on the following news articles, answer the user's question accurately and concisely.

News Articles:
${context}

User Question: ${query}

Please provide a helpful answer based on the news articles above. If the articles don't contain relevant information, say so politely.
      `.trim()

      const response = await axios.post(
        `${this.baseURL}/models/gemini-1.5-flash-latest:generateContent`,
        {
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          params: {
            key: this.apiKey
          }
        }
      )

      const answer = response.data.candidates[0]?.content?.parts[0]?.text || 
        'I apologize, but I was unable to generate a response at this time.'

      return { answer }
    } catch (error) {
      console.error('Error calling Gemini API:', error)
      // Fallback to mock response on API error
      return this.generateMockResponse(query, searchResults)
    }
  }

  generateMockResponse(query, searchResults) {
    if (searchResults.length === 0) {
      return {
        answer: "I couldn't find any relevant news articles related to your question. Please try asking about a different topic or check back later for new articles."
      }
    }

    // Generate a contextual response based on search results
    const topResult = searchResults[0]
    const answer = `Based on recent news articles, here's what I found regarding "${query}":

${topResult.payload.content}

This information comes from "${topResult.payload.title}" and is among the most relevant articles in our database. Would you like me to provide more details about any specific aspect?`

    return { answer }
  }
}

export default new GeminiService()