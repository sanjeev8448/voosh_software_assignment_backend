#!/bin/bash

# Voosh RAG System Setup Script

set -e

echo "🚀 Setting up Voosh RAG System..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment files if they don't exist
if [ ! -f .env ]; then
    echo "📄 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please update .env with your API keys before running the system"
fi

if [ ! -f backend/.env ]; then
    echo "📄 Creating backend .env file..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please update backend/.env with your configuration"
fi

# Create data directory for news ingestion
mkdir -p backend/data

# Install Python dependencies for ingestion script
echo "🐍 Setting up Python environment for news ingestion..."
if command -v python3 &> /dev/null; then
    python3 -m pip install -r backend/scripts/requirements.txt
    echo "✅ Python dependencies installed"
else
    echo "⚠️  Python 3 not found. Install Python 3 to use the news ingestion script."
fi

# Start services
echo "🐳 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check service health
echo "🏥 Checking service health..."

# Check Redis
if docker-compose exec redis redis-cli ping | grep -q PONG; then
    echo "✅ Redis is running"
else
    echo "❌ Redis is not responding"
fi

# Check Qdrant
if curl -s http://localhost:6333/collections | grep -q "collections"; then
    echo "✅ Qdrant is running"
else
    echo "❌ Qdrant is not responding"
fi

# Check backend
if curl -s http://localhost:3001/health | grep -q "healthy"; then
    echo "✅ Backend API is running"
else
    echo "❌ Backend API is not responding"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📖 Next steps:"
echo "1. Update environment files with your API keys"
echo "2. Run news ingestion: python3 backend/scripts/ingest_news.py"
echo "3. Access the application:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:3001"
echo "   - Qdrant Dashboard: http://localhost:6333/dashboard"
echo ""
echo "🛠  Useful commands:"
echo "   - View logs: docker-compose logs -f"
echo "   - Stop services: docker-compose down"
echo "   - Restart services: docker-compose restart"