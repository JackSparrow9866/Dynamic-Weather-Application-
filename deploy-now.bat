@echo off
REM Quick deployment script for Dynamic Weather Application (Windows)
REM Run this script to deploy your app to GitHub Pages

echo 🌍 Deploying Dynamic Weather Application
echo =========================================

REM Check if we're in the right directory
if not exist "package.json" (
    echo ❌ Error: package.json not found. Please run this script from the project root.
    pause
    exit /b 1
)

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
)

REM Run tests
echo 🧪 Running tests...
npm run test

REM Build the project
echo 🔨 Building project...
npm run build

REM Initialize git if needed
if not exist ".git" (
    echo 📁 Initializing Git repository...
    git init
)

REM Add all files
echo 📝 Adding files to Git...
git add .

REM Commit changes
echo 💾 Committing changes...
git commit -m "feat: deploy Dynamic Weather Application"

REM Add remote if not exists
echo 🔗 Adding remote origin...
git remote add origin https://github.com/Drona-Balasara/dynamic-weather-application.git 2>nul

REM Push to main branch
echo 🌟 Pushing to GitHub...
git branch -M main
git push -u origin main

REM Deploy to GitHub Pages
echo 🚀 Deploying to GitHub Pages...
npm run deploy

echo.
echo ✅ Deployment completed successfully!
echo.
echo 🌐 Your app will be available at:
echo https://Drona-Balasara.github.io/dynamic-weather-application
echo.
echo 📋 Next steps:
echo 1. Go to https://github.com/Drona-Balasara/dynamic-weather-application
echo 2. Go to Settings ^> Pages
echo 3. Select 'gh-pages' branch as source
echo 4. Wait 5-10 minutes for the site to be live

pause