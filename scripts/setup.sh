#!/bin/bash

set -e

echo "Setting up MiniTask..."

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "Error: Docker not found. Please install Docker first."
    exit 1
fi

# Check Docker Compose
if ! docker compose version &> /dev/null; then
    echo "Error: Docker Compose not found. Please install Docker Compose first."
    exit 1
fi

# Copy environment file
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "Please edit .env with your configuration"
fi

# Start services
echo "Starting Docker services..."
docker compose up -d

# Wait for database
echo "Waiting for database..."
sleep 5

# Run migrations
echo "Running database migrations..."
docker compose exec app npx prisma migrate deploy

echo ""
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your configuration"
echo "  2. Open http://localhost:3000"
echo ""
echo "Commands:"
echo "  make dev      - Start development"
echo "  make test     - Run tests"
echo "  make help     - Show all commands"
