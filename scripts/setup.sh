#!/bin/bash

# Supply Chain Tracking Platform Setup Script
# This script sets up the entire platform

set -e

echo "🚀 Supply Chain Tracking Platform Setup"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo -e "${RED}This script should not be run as root${NC}"
   exit 1
fi

# Check prerequisites
echo "Checking prerequisites..."

command -v node >/dev/null 2>&1 || {
    echo -e "${RED}Node.js is required but not installed. Install from https://nodejs.org${NC}"
    exit 1
}

command -v npm >/dev/null 2>&1 || {
    echo -e "${RED}npm is required but not installed.${NC}"
    exit 1
}

echo -e "${GREEN}✓ Node.js and npm found${NC}"

# Function to create .env file if it doesn't exist
create_env_file() {
    local dir=$1
    local example_file="${dir}/.env.example"
    local env_file="${dir}/.env"

    if [ ! -f "$env_file" ]; then
        if [ -f "$example_file" ]; then
            echo "Creating $env_file from example..."
            cp "$example_file" "$env_file"
            echo -e "${YELLOW}⚠ Please update $env_file with your actual values${NC}"
        fi
    else
        echo -e "${GREEN}✓ $env_file already exists${NC}"
    fi
}

# Setup Smart Contracts
echo ""
echo "📜 Setting up Smart Contracts..."
cd contracts
create_env_file "$(pwd)"

if [ ! -d "node_modules" ]; then
    echo "Installing contract dependencies..."
    npm install
fi

echo "Compiling contracts..."
npm run compile

echo -e "${GREEN}✓ Smart contracts compiled${NC}"
cd ..

# Setup Backend
echo ""
echo "🔧 Setting up Backend API..."
cd backend
create_env_file "$(pwd)"

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi

# Create necessary directories
mkdir -p logs uploads models

echo -e "${GREEN}✓ Backend setup complete${NC}"
cd ..

# Setup Vendor Portal
echo ""
echo "🎨 Setting up Vendor Portal..."
cd vendor-portal
create_env_file "$(pwd)"

if [ ! -d "node_modules" ]; then
    echo "Installing vendor portal dependencies..."
    npm install
fi

echo -e "${GREEN}✓ Vendor portal setup complete${NC}"
cd ..

# Setup Consumer App
echo ""
echo "📱 Setting up Consumer App..."
cd consumer-app
create_env_file "$(pwd)"

if [ ! -d "node_modules" ]; then
    echo "Installing consumer app dependencies..."
    npm install
fi

echo -e "${GREEN}✓ Consumer app setup complete${NC}"
cd ..

# Setup Docker environment
echo ""
echo "🐳 Setting up Docker environment..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${YELLOW}⚠ Please update .env with your MongoDB credentials${NC}"
fi

# Summary
echo ""
echo "================================"
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo "================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Update environment variables:"
echo "   - contracts/.env (blockchain configuration)"
echo "   - backend/.env (API configuration)"
echo "   - vendor-portal/.env.local (frontend config)"
echo "   - consumer-app/.env.local (frontend config)"
echo ""
echo "2. Deploy smart contracts:"
echo "   cd contracts && npm run deploy:testnet"
echo ""
echo "3. Start services:"
echo "   "
echo "   Option A - Docker Compose (recommended):"
echo "   docker-compose up -d"
echo ""
echo "   Option B - Manual:"
echo "   # Terminal 1: Start backend"
echo "   cd backend && npm run dev"
echo ""
echo "   # Terminal 2: Start vendor portal"
echo "   cd vendor-portal && npm run dev"
echo ""
echo "   # Terminal 3: Start consumer app"
echo "   cd consumer-app && npm run dev"
echo ""
echo "4. Access the applications:"
echo "   - Vendor Portal: http://localhost:3000"
echo "   - Consumer App: http://localhost:3001"
echo "   - API: http://localhost:5000"
echo ""
echo "For more information, see docs/DEPLOYMENT.md"
echo ""
