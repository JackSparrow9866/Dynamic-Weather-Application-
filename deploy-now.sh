#!/bin/bash

# Quick deployment script for Dynamic Weather Application
# Run this script to deploy your app to GitHub Pages

echo "🌍 Deploying Dynamic Weather Application"
echo "========================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Run tests
echo "🧪 Running tests..."
npm run test

# Build the project
echo "🔨 Building project..."
npm run build

# Initialize git if needed
if [ ! -d ".git" ]; then
    echo "📁 Initializing Git repository..."
    git init
fi

# Add all files
echo "📝 Adding files to Git..."
git add .

# Check if there are changes to commit
if git diff --staged --quiet; then
    echo "ℹ️  No changes to commit."
else
    # Commit changes
    echo "💾 Committing changes..."
    git commit -m "feat: deploy Dynamic Weather Application

- Premium weather app with React + TypeScript
- Interactive 3D globe with Three.js
- Glassmorphism design with dynamic backgrounds
- PWA support with offline capabilities
- Responsive design for all devices
- Free Open-Meteo API integration"
fi

# Add remote if not exists
REMOTE_URL="https://github.com/Drona-Balasara/dynamic-weather-application.git"
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "🔗 Adding remote origin..."
    git remote add origin $REMOTE_URL
fi

# Push to main branch
echo "🌟 Pushing to GitHub..."
git branch -M main
git push -u origin main

# Deploy to GitHub Pages
echo "🚀 Deploying to GitHub Pages..."
npm run deploy

echo ""
echo "✅ Deployment completed successfully!"
echo ""
echo "🌐 Your app will be available at:"
echo "https://Drona-Balasara.github.io/dynamic-weather-application"
echo ""
echo "📋 Next steps:"
echo "1. Go to https://github.com/Drona-Balasara/dynamic-weather-application"
echo "2. Go to Settings > Pages"
echo "3. Select 'gh-pages' branch as source"
echo "4. Wait 5-10 minutes for the site to be live"