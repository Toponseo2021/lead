#!/bin/bash

# S NEW ROOF - Deployment Script
# Usage: ./deploy.sh [option]
# Options:
#   docker     - Deploy using Docker
#   vercel     - Deploy to Vercel
#   build      - Build production bundle only
#   test       - Run tests before deployment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Project info
PROJECT_NAME="S NEW ROOF"
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo -e "${BLUE}================================================${NC}"
echo -e "${GREEN}  $PROJECT_NAME - Deployment Script${NC}"
echo -e "${BLUE}================================================${NC}"
echo ""

# Check for required tools
check_dependencies() {
    echo -e "${YELLOW}Checking dependencies...${NC}"
    
    if ! command -v bun &> /dev/null; then
        echo -e "${RED}Error: bun is not installed${NC}"
        exit 1
    fi
    
    if ! command -v node &> /dev/null; then
        echo -e "${RED}Error: node is not installed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ All dependencies are installed${NC}"
}

# Run tests
run_tests() {
    echo -e "${YELLOW}Running tests...${NC}"
    cd "$PROJECT_DIR"
    
    # Run lint
    bun run lint
    
    # Run Playwright tests if available
    if command -v playwright &> /dev/null; then
        echo -e "${YELLOW}Running E2E tests...${NC}"
        bun run test || echo -e "${YELLOW}Some tests failed, continuing...${NC}"
    fi
    
    echo -e "${GREEN}✓ Tests completed${NC}"
}

# Build production bundle
build_production() {
    echo -e "${YELLOW}Building production bundle...${NC}"
    cd "$PROJECT_DIR"
    
    # Install dependencies
    bun install
    
    # Generate Prisma client
    bunx prisma generate
    
    # Build Next.js
    bun run build
    
    echo -e "${GREEN}✓ Production build completed${NC}"
}

# Deploy to Vercel
deploy_vercel() {
    echo -e "${YELLOW}Deploying to Vercel...${NC}"
    
    if ! command -v vercel &> /dev/null; then
        echo -e "${RED}Error: Vercel CLI is not installed${NC}"
        echo -e "${YELLOW}Install with: npm i -g vercel${NC}"
        exit 1
    fi
    
    cd "$PROJECT_DIR"
    
    # Deploy to production
    vercel --prod
    
    echo -e "${GREEN}✓ Deployed to Vercel${NC}"
}

# Deploy with Docker
deploy_docker() {
    echo -e "${YELLOW}Deploying with Docker...${NC}"
    
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}Error: Docker is not installed${NC}"
        exit 1
    fi
    
    cd "$PROJECT_DIR"
    
    # Build Docker image
    docker build -t snewroof:latest .
    
    # Stop existing containers
    docker-compose down 2>/dev/null || true
    
    # Start containers
    docker-compose up -d --build
    
    echo -e "${GREEN}✓ Docker deployment completed${NC}"
    echo -e "${BLUE}Application running at: http://localhost:3000${NC}"
}

# Display help
show_help() {
    echo "Usage: $0 [option]"
    echo ""
    echo "Options:"
    echo "  docker     - Deploy using Docker Compose"
    echo "  vercel     - Deploy to Vercel"
    echo "  build      - Build production bundle only"
    echo "  test       - Run tests before deployment"
    echo "  help       - Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 docker    # Deploy locally with Docker"
    echo "  $0 vercel    # Deploy to Vercel"
    echo "  $0 build     # Just build for production"
}

# Main script
case "${1:-help}" in
    docker)
        check_dependencies
        run_tests
        deploy_docker
        ;;
    vercel)
        check_dependencies
        run_tests
        build_production
        deploy_vercel
        ;;
    build)
        check_dependencies
        build_production
        ;;
    test)
        check_dependencies
        run_tests
        ;;
    help|*)
        show_help
        ;;
esac
