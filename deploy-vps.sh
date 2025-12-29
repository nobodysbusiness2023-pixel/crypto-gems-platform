#!/bin/bash

# Crypto Selenax VPS Deployment Script
# Run this on your Hostinger VPS after uploading the package

echo "================================================"
echo "Deploying Crypto Selenax to VPS"
echo "================================================"

# Configuration
APP_DIR="/var/www/crypto-selenax"
APP_PORT=3001
APP_NAME="crypto-selenax"

# Navigate to app directory
cd $APP_DIR

# Extract deployment package
echo "[1/6] Extracting deployment package..."
tar -xzf crypto-selenax-deploy-20251229.tar.gz

# Install pnpm if not installed
if ! command -v pnpm &> /dev/null; then
    echo "[2/6] Installing pnpm..."
    sudo npm install -g pnpm
fi

# Install dependencies
echo "[3/6] Installing dependencies..."
pnpm install

# Build production
echo "[4/6] Building production..."
cd apps/web
pnpm build

# Install PM2 if not installed
if ! command -v pm2 &> /dev/null; then
    echo "[5/6] Installing PM2..."
    sudo npm install -g pm2
fi

# Stop existing process if running
pm2 delete $APP_NAME 2>/dev/null || true

# Start application
echo "[6/6] Starting application on port $APP_PORT..."
PORT=$APP_PORT pm2 start npm --name "$APP_NAME" -- start

# Save PM2 configuration
pm2 save

echo "================================================"
echo "✅ Deployment Complete!"
echo "================================================"
echo "Application: $APP_NAME"
echo "Port: $APP_PORT"
echo "Directory: $APP_DIR"
echo ""
echo "Next steps:"
echo "1. Configure nginx reverse proxy"
echo "2. Update DNS to point to VPS IP"
echo "3. Enable HTTPS with certbot"
echo ""
echo "View logs: pm2 logs $APP_NAME"
echo "================================================"
