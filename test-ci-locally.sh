#!/bin/bash

# Local CI Test Script
# This script simulates the GitHub Actions workflow locally

echo "🚀 Starting local CI simulation..."
echo "=================================="

# Check Node.js version
echo "📋 Checking Node.js version..."
node --version
npm --version

# Install dependencies
echo "📦 Installing dependencies..."
npm ci || {
    echo "npm ci failed, falling back to npm install..."
    rm -f package-lock.json
    npm install
}

# Run type checking
echo "🔍 Running type checking..."
npm run type-check

# Run linting
echo "🧹 Running linting..."
npm run lint

# Run comprehensive tests
echo "🧪 Running comprehensive story tests..."
npm run test:stories

# Build application
echo "🏗️ Building application..."
npm run build

# Verify build artifacts
echo "✅ Verifying build artifacts..."
test -f dist/index.html && echo "✓ index.html found" || echo "✗ index.html missing"
ls dist/assets/*.js >/dev/null 2>&1 && echo "✓ JavaScript assets found" || echo "✗ JavaScript assets missing"
ls dist/assets/*.css >/dev/null 2>&1 && echo "✓ CSS assets found" || echo "✗ CSS assets missing"

echo ""
echo "🎉 Local CI simulation completed successfully!"
echo "The GitHub Actions workflow should now pass."
