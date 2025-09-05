#!/bin/bash

# Ecommerce Backend Deployment Script
echo "🚀 Starting deployment process..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version must be 18 or higher. Current version: $(node -v)"
    exit 1
fi

print_status "Node.js version check passed: $(node -v)"

# Install dependencies
print_status "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    print_error "Failed to install dependencies"
    exit 1
fi

# Generate Prisma client
print_status "Generating Prisma client..."
npx prisma generate

if [ $? -ne 0 ]; then
    print_error "Failed to generate Prisma client"
    exit 1
fi

# Build the project
print_status "Building project..."
npm run build

if [ $? -ne 0 ]; then
    print_error "Build failed"
    exit 1
fi

# Check if .env exists
if [ ! -f .env ]; then
    print_warning ".env file not found. Please create one with your configuration."
    print_warning "See DEPLOYMENT.md for example configuration."
fi

# Check if PM2 is installed
if command -v pm2 &> /dev/null; then
    print_status "PM2 found. Using PM2 for process management..."
    
    # Stop existing process if running
    pm2 delete ecommerce-backend 2>/dev/null || true
    
    # Start with PM2
    pm2 start ecosystem.config.js
    pm2 save
    
    print_status "Application started with PM2!"
    print_status "Use 'pm2 status' to check status"
    print_status "Use 'pm2 logs ecommerce-backend' to view logs"
    
else
    print_warning "PM2 not found. Install with: npm install -g pm2"
    print_status "Starting with regular Node.js..."
    
    # Start with regular node
    npm start &
    
    print_status "Application started!"
    print_warning "Consider using PM2 for better process management in production"
fi

print_status "🎉 Deployment completed successfully!"
print_status "Your backend is running on http://localhost:3000"
print_status "API endpoints are available at http://localhost:3000/api"

echo ""
echo "📋 Next steps:"
echo "   1. Update your mobile app's API URL to point to this server"
echo "   2. Configure your firewall to allow traffic on port 3000"
echo "   3. Set up SSL certificate for HTTPS (optional)"
echo "   4. Configure a reverse proxy with Nginx (optional)"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
