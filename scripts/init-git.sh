#!/bin/bash

# Initialize Git repository and push to GitHub
# Usage: ./scripts/init-git.sh <github-username> <repository-name>

set -e

USERNAME=${1:-"Drona-Balasara"}
REPO_NAME=${2:-"dynamic-weather-application"}

echo "🚀 Initializing Git repository for $USERNAME/$REPO_NAME"

# Initialize git if not already initialized
if [ ! -d ".git" ]; then
    echo "📁 Initializing Git repository..."
    git init
fi

# Add all files
echo "📝 Adding files to Git..."
git add .

# Initial commit
echo "💾 Creating initial commit..."
git commit -m "feat: initial commit - Dynamic Weather Application

- Premium weather app with React + TypeScript
- Interactive 3D globe with Three.js
- Glassmorphism design with dynamic backgrounds
- PWA support with offline capabilities
- Responsive design for all devices
- Free Open-Meteo API integration"

# Add remote origin
echo "🔗 Adding remote origin..."
git remote add origin https://github.com/$USERNAME/$REPO_NAME.git

# Create main branch and push
echo "🌟 Pushing to GitHub..."
git branch -M main
git push -u origin main

echo "✅ Repository initialized successfully!"
echo ""
echo "🌐 Next steps:"
echo "1. Go to https://github.com/$USERNAME/$REPO_NAME"
echo "2. Enable GitHub Pages in Settings > Pages"
echo "3. Select 'gh-pages' branch as source"
echo "4. Your app will be live at: https://$USERNAME.github.io/$REPO_NAME"
echo ""
echo "🚀 To deploy manually: npm run deploy"