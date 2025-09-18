#!/usr/bin/env python3
"""
News Ingestion Script for Voosh RAG System

This script downloads news articles, creates embeddings, and stores them in Qdrant.
It supports RSS feeds and static JSON files as news sources.
"""

import os
import json
import time
import logging
import hashlib
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from urllib.parse import urljoin, urlparse
import uuid

import requests
import feedparser
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class NewsIngester:
    """News article ingestion and embedding service"""
    
    def __init__(self):
        # Initialize embedding model
        self.embedding_model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
        logger.info("✅ Loaded embedding model: all-MiniLM-L6-v2")
        
        # Initialize Qdrant client
        self.qdrant_client = QdrantClient(
            url=os.getenv('QDRANT_URL', 'http://localhost:6333'),
            api_key=os.getenv('QDRANT_API_KEY', None)
        )
        
        self.collection_name = os.getenv('QDRANT_COLLECTION', 'news_articles')
        
        # Setup collection
        self._setup_collection()
    
    def _setup_collection(self):
        """Create Qdrant collection if it doesn't exist"""
        try:
            collections = self.qdrant_client.get_collections()
            collection_names = [col.name for col in collections.collections]
            
            if self.collection_name not in collection_names:
                self.qdrant_client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(
                        size=384,  # all-MiniLM-L6-v2 embedding size
                        distance=Distance.COSINE
                    )
                )
                logger.info(f"✅ Created Qdrant collection: {self.collection_name}")
            else:
                logger.info(f"ℹ️  Collection {self.collection_name} already exists")
                
        except Exception as e:
            logger.error(f"❌ Failed to setup Qdrant collection: {e}")
            raise
    
    def fetch_rss_articles(self, rss_urls: List[str], max_articles: int = 50) -> List[Dict[str, Any]]:
        """Fetch articles from RSS feeds"""
        articles = []
        
        for rss_url in rss_urls:
            try:
                logger.info(f"📰 Fetching RSS feed: {rss_url}")
                feed = feedparser.parse(rss_url)
                
                if feed.bozo:
                    logger.warning(f"⚠️  RSS feed may have issues: {rss_url}")
                
                for entry in feed.entries:
                    if len(articles) >= max_articles:
                        break
                    
                    # Extract article data
                    article = {
                        'title': entry.get('title', ''),
                        'content': self._clean_content(entry.get('summary', '') or entry.get('description', '')),
                        'url': entry.get('link', ''),
                        'published_at': self._parse_date(entry.get('published', '')),
                        'source': feed.feed.get('title', 'Unknown'),
                        'id': hashlib.md5(entry.get('link', str(uuid.uuid4())).encode()).hexdigest()
                    }
                    
                    if article['content'] and len(article['content']) > 100:
                        articles.append(article)
                
                logger.info(f"📑 Fetched {len([a for a in articles if any(rss_url in a.get('source', '') for rss_url in rss_urls)])} articles from {rss_url}")
                
            except Exception as e:
                logger.error(f"❌ Failed to fetch RSS feed {rss_url}: {e}")
                continue
        
        return articles[:max_articles]
    
    def load_static_articles(self, json_file: str) -> List[Dict[str, Any]]:
        """Load articles from static JSON file"""
        try:
            with open(json_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            articles = []
            for item in data.get('articles', []):
                article = {
                    'title': item.get('title', ''),
                    'content': self._clean_content(item.get('content', '')),
                    'url': item.get('url', ''),
                    'published_at': item.get('published_at', datetime.now().isoformat()),
                    'source': item.get('source', 'Static Source'),
                    'id': item.get('id', str(uuid.uuid4()))
                }
                
                if article['content']:
                    articles.append(article)
            
            logger.info(f"📁 Loaded {len(articles)} articles from {json_file}")
            return articles
            
        except Exception as e:
            logger.error(f"❌ Failed to load static articles: {e}")
            return []
    
    def _clean_content(self, content: str) -> str:
        """Clean and normalize article content"""
        if not content:
            return ""
        
        # Remove HTML tags (basic cleaning)
        import re
        content = re.sub(r'<[^>]+>', '', content)
        
        # Remove extra whitespace
        content = ' '.join(content.split())
        
        # Limit content length
        if len(content) > 2000:
            content = content[:2000] + "..."
        
        return content.strip()
    
    def _parse_date(self, date_str: str) -> str:
        """Parse and normalize date strings"""
        if not date_str:
            return datetime.now().isoformat()
        
        try:
            # Try parsing common date formats
            import dateutil.parser
            parsed_date = dateutil.parser.parse(date_str)
            return parsed_date.isoformat()
        except:
            return datetime.now().isoformat()
    
    def chunk_articles(self, articles: List[Dict[str, Any]], max_chunk_size: int = 500) -> List[Dict[str, Any]]:
        """Split articles into smaller chunks for better retrieval"""
        chunks = []
        
        for article in articles:
            content = article['content']
            
            # Split content into sentences
            sentences = content.split('. ')
            
            current_chunk = ""
            chunk_sentences = []
            
            for sentence in sentences:
                # Check if adding this sentence would exceed chunk size
                if len(current_chunk) + len(sentence) + 2 > max_chunk_size and current_chunk:
                    # Save current chunk
                    chunk = {
                        'title': article['title'],
                        'content': current_chunk.strip(),
                        'url': article['url'],
                        'published_at': article['published_at'],
                        'source': article['source'],
                        'chunk_id': len(chunks) + 1,
                        'original_id': article['id']
                    }
                    chunks.append(chunk)
                    
                    # Start new chunk
                    current_chunk = sentence
                    chunk_sentences = [sentence]
                else:
                    # Add sentence to current chunk
                    if current_chunk:
                        current_chunk += ". " + sentence
                    else:
                        current_chunk = sentence
                    chunk_sentences.append(sentence)
            
            # Add remaining content as final chunk
            if current_chunk.strip():
                chunk = {
                    'title': article['title'],
                    'content': current_chunk.strip(),
                    'url': article['url'],
                    'published_at': article['published_at'],
                    'source': article['source'],
                    'chunk_id': len(chunks) + 1,
                    'original_id': article['id']
                }
                chunks.append(chunk)
        
        logger.info(f"📄 Created {len(chunks)} chunks from {len(articles)} articles")
        return chunks
    
    def create_embeddings(self, chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Create embeddings for article chunks"""
        logger.info("🧠 Creating embeddings...")
        
        # Prepare texts for embedding
        texts = []
        for chunk in chunks:
            # Combine title and content for better embeddings
            text = f"{chunk['title']}. {chunk['content']}"
            texts.append(text)
        
        # Create embeddings in batches
        batch_size = 32
        embeddings = []
        
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i + batch_size]
            batch_embeddings = self.embedding_model.encode(
                batch_texts,
                convert_to_tensor=False,
                show_progress_bar=True
            )
            embeddings.extend(batch_embeddings)
            
            logger.info(f"📊 Processed {min(i + batch_size, len(texts))}/{len(texts)} embeddings")
        
        # Add embeddings to chunks
        for chunk, embedding in zip(chunks, embeddings):
            chunk['embedding'] = embedding.tolist()
        
        logger.info("✅ All embeddings created successfully")
        return chunks
    
    def store_in_qdrant(self, chunks: List[Dict[str, Any]]):
        """Store embedded chunks in Qdrant"""
        logger.info(f"💾 Storing {len(chunks)} chunks in Qdrant...")
        
        # Prepare points for Qdrant
        points = []
        for chunk in chunks:
            point = PointStruct(
                id=chunk['chunk_id'],
                vector=chunk['embedding'],
                payload={
                    'title': chunk['title'],
                    'content': chunk['content'],
                    'url': chunk['url'],
                    'published_at': chunk['published_at'],
                    'source': chunk['source'],
                    'original_id': chunk['original_id']
                }
            )
            points.append(point)
        
        # Upload in batches
        batch_size = 100
        for i in range(0, len(points), batch_size):
            batch_points = points[i:i + batch_size]
            
            self.qdrant_client.upsert(
                collection_name=self.collection_name,
                wait=True,
                points=batch_points
            )
            
            logger.info(f"💾 Uploaded batch {i//batch_size + 1}/{(len(points) + batch_size - 1)//batch_size}")
        
        logger.info("✅ All chunks stored in Qdrant successfully")
    
    def run_ingestion(self, sources: Dict[str, Any]):
        """Run complete ingestion pipeline"""
        start_time = time.time()
        logger.info("🚀 Starting news ingestion pipeline...")
        
        articles = []
        
        # Fetch from RSS feeds
        if sources.get('rss_feeds'):
            rss_articles = self.fetch_rss_articles(
                sources['rss_feeds'], 
                sources.get('max_articles', 50)
            )
            articles.extend(rss_articles)
        
        # Load from static files
        if sources.get('static_files'):
            for file_path in sources['static_files']:
                static_articles = self.load_static_articles(file_path)
                articles.extend(static_articles)
        
        if not articles:
            logger.error("❌ No articles found from any source")
            return
        
        logger.info(f"📚 Total articles collected: {len(articles)}")
        
        # Create chunks
        chunks = self.chunk_articles(articles)
        
        # Create embeddings
        embedded_chunks = self.create_embeddings(chunks)
        
        # Store in Qdrant
        self.store_in_qdrant(embedded_chunks)
        
        elapsed_time = time.time() - start_time
        logger.info(f"🎉 Ingestion completed in {elapsed_time:.2f} seconds")
        logger.info(f"📊 Final stats: {len(articles)} articles → {len(chunks)} chunks")

def create_sample_news_data():
    """Create sample news data for testing"""
    sample_articles = {
        "articles": [
            {
                "id": "tech_001",
                "title": "AI Revolution: New Language Models Transform Industries",
                "content": "Artificial intelligence continues to revolutionize various industries with the introduction of more sophisticated language models. Companies are implementing AI solutions for customer service, content creation, and data analysis. The latest developments show remarkable improvements in understanding context and generating human-like responses. Experts predict that AI will become even more integrated into daily business operations, with significant impacts on productivity and innovation.",
                "url": "https://example.com/ai-revolution-2024",
                "published_at": "2024-01-15T10:00:00Z",
                "source": "Tech News Daily"
            },
            {
                "id": "business_001",
                "title": "Global Markets Show Resilience Amid Economic Uncertainty",
                "content": "Global financial markets have demonstrated remarkable resilience despite ongoing economic uncertainties. Technology stocks have led the recovery, with major indices showing positive trends. Analysts attribute this growth to strong corporate earnings and investor confidence in emerging technologies. The Federal Reserve's recent policy decisions have also contributed to market stability, encouraging continued investment in growth sectors.",
                "url": "https://example.com/markets-resilience-2024",
                "published_at": "2024-01-14T15:30:00Z",
                "source": "Financial Times"
            },
            {
                "id": "climate_001",
                "title": "New Climate Policies Drive Sustainable Development",
                "content": "Governments worldwide are implementing comprehensive climate policies to address environmental challenges and promote sustainable development. The new regulations focus on renewable energy adoption, carbon emission reduction, and green technology investment. Industry leaders are responding positively, with many companies announcing ambitious sustainability goals. Environmental scientists praise these measures as crucial steps toward achieving global climate targets.",
                "url": "https://example.com/climate-policies-2024",
                "published_at": "2024-01-13T09:15:00Z",
                "source": "Environmental Report"
            },
            {
                "id": "health_001",
                "title": "Medical Breakthrough: Gene Therapy Shows Promise",
                "content": "Researchers have achieved a significant breakthrough in gene therapy, offering new hope for treating previously incurable genetic disorders. Clinical trials have shown promising results, with patients experiencing substantial improvements in their conditions. The therapy targets specific genetic mutations and has demonstrated both safety and efficacy. Medical professionals are optimistic about the potential for expanding treatment options for various genetic diseases.",
                "url": "https://example.com/gene-therapy-breakthrough-2024",
                "published_at": "2024-01-12T14:20:00Z",
                "source": "Medical Journal"
            },
            {
                "id": "space_001",
                "title": "Space Exploration Reaches New Milestones",
                "content": "The space industry has achieved several remarkable milestones this year, including successful missions to Mars and the Moon. Private companies are playing an increasingly important role in space exploration, collaborating with government agencies on ambitious projects. New technologies are making space travel more efficient and cost-effective. Scientists are excited about upcoming missions that will further our understanding of the universe and potentially discover signs of extraterrestrial life.",
                "url": "https://example.com/space-exploration-2024",
                "published_at": "2024-01-11T11:45:00Z",
                "source": "Space News Network"
            }
        ]
    }
    
    # Create sample data file
    os.makedirs('data', exist_ok=True)
    with open('data/sample_news.json', 'w', encoding='utf-8') as f:
        json.dump(sample_articles, f, indent=2, ensure_ascii=False)
    
    logger.info("📄 Created sample news data file: data/sample_news.json")

def main():
    """Main ingestion function"""
    
    # Create sample data if it doesn't exist
    if not os.path.exists('data/sample_news.json'):
        create_sample_news_data()
    
    # Configure ingestion sources
    sources = {
        'static_files': ['data/sample_news.json'],
        'rss_feeds': [
            'https://feeds.reuters.com/reuters/topNews',
            'https://feeds.bbci.co.uk/news/rss.xml',
            'https://rss.cnn.com/rss/edition.rss'
        ],
        'max_articles': 50
    }
    
    # Run ingestion
    ingester = NewsIngester()
    ingester.run_ingestion(sources)

if __name__ == "__main__":
    main()