# Voosh RAG System - Project Structure

This document outlines the complete file structure for both frontend and backend repositories.

## 📁 Frontend Repository Structure

```
voosh-rag-frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── components/          # React components
│   │   ├── Chat.jsx        # Main chat container
│   │   ├── Chat.scss       # Chat styles
│   │   ├── Header.jsx      # Application header
│   │   ├── Header.scss     # Header styles
│   │   ├── Message.jsx     # Individual message
│   │   ├── Message.scss    # Message styles
│   │   ├── MessageList.jsx # Message list container
│   │   ├── MessageList.scss# Message list styles
│   │   ├── MessageInput.jsx# Message input form
│   │   └── MessageInput.scss# Input styles
│   ├── services/           # API services
│   │   └── apiService.js   # Backend API integration
│   ├── styles/             # Global styles
│   │   ├── index.scss      # Global styles & design system
│   │   └── App.scss        # App component styles
│   ├── App.jsx             # Main application
│   └── main.jsx            # Application entry point
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore file
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── README.md               # Frontend documentation
├── vite.config.js          # Vite configuration
├── Dockerfile.frontend     # Frontend Docker config
└── nginx.conf              # Nginx configuration
```

## 📁 Backend Repository Structure

```
voosh-rag-backend/
├── src/
│   ├── routes/             # API route handlers
│   │   ├── sessionRoutes.js# Session management
│   │   ├── chatRoutes.js   # Chat operations
│   │   └── historyRoutes.js# History management
│   ├── services/           # Business logic services
│   │   ├── redisService.js # Redis client & operations
│   │   ├── qdrantService.js# Vector database operations
│   │   └── geminiService.js# AI response generation
│   ├── middleware/         # Express middleware
│   │   ├── errorHandler.js # Global error handling
│   │   └── rateLimiter.js  # Request rate limiting
│   └── server.js           # Main server application
├── scripts/                # Utility scripts
│   ├── ingest_news.py      # News ingestion script
│   └── requirements.txt    # Python dependencies
├── data/                   # News data storage
│   └── sample_news.json    # Sample news articles
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore file
├── package.json            # Dependencies and scripts
├── README.md               # Backend documentation
└── Dockerfile              # Backend Docker config
```

## 📁 Root Project Structure

```
voosh-rag-system/
├── backend/                # Backend API server
├── frontend/               # React frontend (or separate repo)
├── docker-compose.yml      # Multi-service orchestration
├── scripts/                # Setup and utility scripts
│   └── setup.sh           # Automated setup script
├── .env.example            # Root environment variables
├── .gitignore              # Git ignore file
├── PROJECT_STRUCTURE.md    # This file
└── README.md               # Main project documentation
```

## 🔧 Key Configuration Files

### Frontend Configuration
- `vite.config.js` - Vite build configuration
- `package.json` - Dependencies and scripts
- `.env` - Environment variables
- `nginx.conf` - Production web server config

### Backend Configuration
- `package.json` - Node.js dependencies
- `.env` - Environment variables
- `Dockerfile` - Container configuration

### Development Setup
- `docker-compose.yml` - Multi-service development environment
- `scripts/setup.sh` - Automated setup script

## 🗂 Data Flow Structure

```
News Articles (RSS/JSON)
    ↓
Python Ingestion Script
    ↓
Text Chunking & Embedding
    ↓
Qdrant Vector Database
    ↓
Express API Server ←→ Redis Cache
    ↓
React Frontend
```

## 📦 Deployment Structure

### Local Development
```
Docker Compose
├── Redis Container
├── Qdrant Container  
├── Backend Container
└── Frontend Container
```

### Production Deployment
```
Frontend (Vercel/Netlify)
    ↓ API calls
Backend (Render/Railway)
    ↓ connects to
Redis (Redis Cloud) + Qdrant (Cloud)
```

This structure provides clear separation of concerns, scalability, and maintainability for the complete RAG system.