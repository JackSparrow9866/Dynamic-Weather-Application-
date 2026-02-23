# PowerShell script for Windows deployment
# Usage: .\scripts\deploy.ps1 -Username "Drona-Balasara" -RepoName "dynamic-weather-application"

param(
    [string]$Username = "Drona-Balasara",
    [string]$RepoName = "dynamic-weather-application"
)

Write-Host "🚀 Deploying Dynamic Weather Application to GitHub Pages" -ForegroundColor Green

# Check if git is initialized
if (-not (Test-Path ".git")) {
    Write-Host "📁 Initializing Git repository..." -ForegroundColor Yellow
    git init
}

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Run tests
Write-Host "🧪 Running tests..." -ForegroundColor Yellow
npm run test

# Build the project
Write-Host "🔨 Building project..." -ForegroundColor Yellow
npm run build

# Add all files
Write-Host "📝 Adding files to Git..." -ForegroundColor Yellow
git add .

# Commit changes
$commitMessage = "feat: deploy Dynamic Weather Application"
Write-Host "💾 Committing changes..." -ForegroundColor Yellow
git commit -m $commitMessage

# Add remote if not exists
$remoteUrl = "https://github.com/$Username/$RepoName.git"
$remoteExists = git remote get-url origin 2>$null
if (-not $remoteExists) {
    Write-Host "🔗 Adding remote origin..." -ForegroundColor Yellow
    git remote add origin $remoteUrl
}

# Push to main branch
Write-Host "🌟 Pushing to GitHub..." -ForegroundColor Yellow
git branch -M main
git push -u origin main

# Deploy to GitHub Pages
Write-Host "🚀 Deploying to GitHub Pages..." -ForegroundColor Yellow
npm run deploy

Write-Host "✅ Deployment completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Your app will be available at:" -ForegroundColor Cyan
Write-Host "https://$Username.github.io/$RepoName" -ForegroundColor Blue
Write-Host ""
Write-Host "📋 Don't forget to:" -ForegroundColor Yellow
Write-Host "1. Enable GitHub Pages in repository settings" -ForegroundColor White
Write-Host "2. Select 'gh-pages' branch as source" -ForegroundColor White