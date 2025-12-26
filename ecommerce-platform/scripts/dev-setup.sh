#!/bin/bash

echo "🚀 Local Development Setup"
echo "========================="

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v docker &> /dev/null; then
  echo "❌ Docker is not installed"
  exit 1
fi

if ! command -v docker-compose &> /dev/null; then
  echo "❌ Docker Compose is not installed"
  exit 1
fi

echo "✅ Prerequisites OK"
echo ""

# Start services
echo "Starting services with Docker Compose..."
docker-compose up -d

echo ""
echo "✅ Services started!"
echo ""
echo "Access points:"
echo "  🛒 Frontend: http://localhost:3001"
echo "  📊 Admin:    http://localhost:3002"
echo "  🔌 API:      http://localhost:3000"
echo "  🗄️  Database: localhost:5432"
echo "  💾 Redis:    localhost:6379"
echo ""
echo "View logs: docker-compose logs -f"
echo "Stop services: docker-compose down"
