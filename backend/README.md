# Voosh RAG Backend

A Node.js Express API server for the RAG-powered news chatbot system with Redis caching and Qdrant vector search.

## 🚀 Features

- **RESTful API**: Clean, well-documented endpoints for chat functionality
- **Session Management**: UUID-based sessions with Redis storage
- **Vector Search**: Qdrant integration for semantic news article search
- **Gemini AI Integration**: Google Gemini API for response generation
- **Caching Strategy**: Multi-layer caching with Redis (sessions: 7 days, queries: 1 hour)
- **Rate Limiting**: Request throttling to prevent abuse
- **Error Handling**: Comprehensive error handling and logging
- **Security**: Helmet.js security headers and CORS configuration

## 🛠 Tech Stack

- **Runtime**: Node.js 18+ with ES modules
- **Framework**: Express.js
- **Cache & Sessions**: Redis with ioredis client
- **Vector Database**: Qdrant for embeddings storage
- **AI API**: Google Gemini for response generation
- **Security**: Helmet.js, CORS, rate limiting
- **Utilities**: UUID, Axios, Morgan logging

## 📋 Prerequisites

- Node.js 18+
- Redis server
- Qdrant vector database
- Google Gemini API key (optional for demo)

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/voosh-rag-backend.git
   cd voosh-rag-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=3001
   REDIS_HOST=localhost
   REDIS_PORT=6379
   QDRANT_URL=http://localhost:6333
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3001`

## 🏗 Project Structure

```
src/
├── routes/              # API route handlers
│   ├── sessionRoutes.js # Session management endpoints
│   ├── chatRoutes.js    # Chat message processing
│   └── historyRoutes.js # Chat history endpoints
├── services/            # Business logic services
│   ├── redisService.js  # Redis client and operations
│   ├── qdrantService.js # Vector database operations
│   └── geminiService.js # AI response generation
├── middleware/          # Express middleware
│   ├── errorHandler.js  # Global error handling
│   └── rateLimiter.js   # Request rate limiting
└── server.js           # Main application entry point
```

## 🔗 API Endpoints

### Session Management
- `POST /api/session` - Create new chat session
- `GET /api/session/:sessionId` - Get session information

### Chat Operations
- `POST /api/chat` - Send message and get AI response
- `GET /api/history/:sessionId` - Retrieve chat history
- `POST /api/reset/:sessionId` - Clear session history

### Health Check
- `GET /health` - Server health status

## 📊 Caching Strategy

### Session Caching (Redis)
- **Key Pattern**: `session:{sessionId}`
- **TTL**: 7 days (604,800 seconds)
- **Data**: Complete session with message history
- **Purpose**: Persist user conversations across browser sessions

### Query Caching (Redis)
- **Key Pattern**: `query:{base64_encoded_query}`
- **TTL**: 1 hour (3,600 seconds)
- **Data**: Cached AI responses and source citations
- **Purpose**: Improve response time for repeated questions

### Cache Configuration
```javascript
// Session TTL: 7 days
await redisClient.setex(`session:${sessionId}`, 7 * 24 * 60 * 60, data)

// Query cache TTL: 1 hour
await redisClient.setex(`query:${queryHash}`, 60 * 60, response)
```

## 🔍 RAG Pipeline Architecture

### 1. News Ingestion
- Articles ingested via Python script (`scripts/ingest_news.py`)
- Content chunked into passages for better retrieval
- Embedded using Jina embeddings or sentence-transformers

### 2. Vector Storage
- Embeddings stored in Qdrant vector database
- Cosine similarity search for relevant passages
- Metadata includes title, URL, publish date

### 3. Response Generation
- Top-K passages retrieved based on query similarity
- Context provided to Gemini API for response generation
- Sources cited in final response

## 🛡 Security Features

- **Helmet.js**: Security headers and CSP
- **CORS**: Configured for frontend domain
- **Rate Limiting**: 100 requests per minute per IP
- **Input Validation**: Request parameter validation
- **Error Sanitization**: No sensitive data in error responses

## 🚀 Production Deployment

### Environment Setup
```bash
NODE_ENV=production
PORT=3001
REDIS_URL=redis://your-redis-url
QDRANT_URL=https://your-qdrant-cluster
GEMINI_API_KEY=your_production_api_key
```

### Render.com Deployment
1. Connect GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Configure environment variables
5. Enable auto-deploy on push

## 📈 Performance Considerations

### Redis Configuration
- **Connection pooling**: ioredis with retry logic
- **Memory optimization**: Appropriate TTLs for different data types
- **Monitoring**: Connection event logging

### Response Optimization
- **Query caching**: Avoid redundant AI API calls
- **Async operations**: Non-blocking I/O for better throughput
- **Error recovery**: Graceful fallbacks for service failures

## 🔧 Development

### Running Tests
```bash
npm test
```

### Code Quality
- ESLint configuration for consistent code style
- Error handling patterns
- Logging best practices

### Debugging
- Morgan HTTP request logging
- Detailed error logging with stack traces in development
- Health check endpoint for service monitoring

## 📖 API Documentation

### POST /api/session
Create a new chat session.

**Response:**
```json
{
  "sessionId": "uuid-v4-string",
  "message": "Session created successfully"
}
```

### POST /api/chat
Send a message and receive AI response.

**Request:**
```json
{
  "sessionId": "uuid-v4-string",
  "message": "What's the latest tech news?"
}
```

**Response:**
```json
{
  "answer": "Based on recent articles...",
  "sources": [
    {
      "content": "Article excerpt...",
      "score": 0.95,
      "title": "Article Title"
    }
  ],
  "sessionId": "uuid-v4-string"
}
```

### GET /api/history/:sessionId
Retrieve complete chat history for a session.

**Response:**
```json
{
  "sessionId": "uuid-v4-string",
  "messages": [
    {
      "id": 1234567890,
      "text": "Hello",
      "isUser": true,
      "timestamp": "2024-01-15T10:00:00.000Z"
    }
  ],
  "messageCount": 10
}
```

## 🐳 Docker Support

The application includes Docker configuration for containerized deployment. See `docker-compose.yml` for local development setup.

This backend provides a robust, scalable foundation for the RAG-powered news chatbot with proper caching, error handling, and security measures.