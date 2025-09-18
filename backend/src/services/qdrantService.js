import { QdrantClient } from '@qdrant/qdrant-js'

class QdrantService {
  constructor() {
    this.client = new QdrantClient({
      url: process.env.QDRANT_URL || 'http://localhost:6333',
      apiKey: process.env.QDRANT_API_KEY || undefined
    })
    this.collectionName = process.env.QDRANT_COLLECTION || 'news_articles'
  }

  async healthCheck() {
    try {
      await this.client.getCollections()
      return true
    } catch (error) {
      console.error('Qdrant health check failed:', error)
      throw error
    }
  }

  async searchSimilar(query, limit = 5) {
    try {
      // In a real implementation, you would embed the query here
      // For now, we'll use a mock embedding or simple text search
      console.log(`🔍 Searching for: "${query}" (limit: ${limit})`)
      
      // Mock search results for demonstration
      // In production, replace this with actual vector search
      const mockResults = [
        {
          id: 1,
          score: 0.95,
          payload: {
            title: "Breaking: Technology Advances in AI",
            content: "Recent developments in artificial intelligence have shown remarkable progress in natural language processing and machine learning applications across various industries.",
            url: "https://example.com/tech-news-1",
            publishedAt: "2024-01-15T10:00:00Z"
          }
        },
        {
          id: 2,
          score: 0.87,
          payload: {
            title: "Global Economic Updates",
            content: "Markets have shown resilience despite ongoing challenges, with tech stocks leading the recovery in major indices worldwide.",
            url: "https://example.com/business-news-1",
            publishedAt: "2024-01-14T15:30:00Z"
          }
        },
        {
          id: 3,
          score: 0.82,
          payload: {
            title: "Climate Policy Changes",
            content: "New environmental regulations are being implemented to address climate change concerns and promote sustainable development practices.",
            url: "https://example.com/climate-news-1",
            publishedAt: "2024-01-13T09:15:00Z"
          }
        }
      ]
      
      // Filter results based on query relevance (simple keyword matching for demo)
      const filteredResults = mockResults.filter(result => 
        result.payload.content.toLowerCase().includes(query.toLowerCase()) ||
        result.payload.title.toLowerCase().includes(query.toLowerCase())
      )
      
      return filteredResults.slice(0, limit)
    } catch (error) {
      console.error('Error searching Qdrant:', error)
      // Return empty results on error to prevent breaking the chat
      return []
    }
  }

  async createCollection() {
    try {
      await this.client.createCollection(this.collectionName, {
        vectors: {
          size: 384, // Jina embeddings size
          distance: 'Cosine'
        }
      })
      console.log(`✅ Created Qdrant collection: ${this.collectionName}`)
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log(`ℹ️  Collection ${this.collectionName} already exists`)
      } else {
        throw error
      }
    }
  }

  async addDocuments(documents) {
    try {
      const points = documents.map((doc, index) => ({
        id: index + 1,
        vector: doc.embedding,
        payload: {
          title: doc.title,
          content: doc.content,
          url: doc.url,
          publishedAt: doc.publishedAt
        }
      }))

      await this.client.upsert(this.collectionName, {
        wait: true,
        points
      })

      console.log(`✅ Added ${documents.length} documents to Qdrant`)
    } catch (error) {
      console.error('Error adding documents to Qdrant:', error)
      throw error
    }
  }
}

export default new QdrantService()