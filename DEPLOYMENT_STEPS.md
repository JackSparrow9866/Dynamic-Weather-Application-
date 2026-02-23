# 🚀 Complete Deployment Guide

Follow these steps to get your Dynamic Weather Application live on GitHub Pages.

## 📋 Prerequisites

1. **GitHub Account** - Create one at [github.com](https://github.com)
2. **Git Installed** - Download from [git-scm.com](https://git-scm.com)
3. **Node.js 18+** - Download from [nodejs.org](https://nodejs.org)

## 🎯 Step-by-Step Deployment

### Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** button → **"New repository"**
3. Repository name: `dynamic-weather-application` (or your preferred name)
4. Make it **Public**
5. **Don't** initialize with README (we already have files)
6. Click **"Create repository"**

### Step 2: Update Configuration

1. **Update package.json homepage:**

   ```json
   "homepage": "https://Drona-Balasara.github.io/dynamic-weather-application"
   ```

2. **Update vite.config.ts base path:**

   ```typescript
   base: process.env.NODE_ENV === "production"
     ? "/dynamic-weather-application/"
     : "/";
   ```

3. **Update README.md links:**
   Replace `your-username` with your actual GitHub username

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Test Locally

```bash
# Run tests
npm run test

# Start development server
npm run dev

# Build for production
npm run build
```

### Step 5: Initialize Git and Deploy

#### Option A: Using the Script (Recommended)

**For Linux/Mac:**

```bash
chmod +x scripts/init-git.sh
./scripts/init-git.sh Drona-Balasara dynamic-weather-application
```

**For Windows (PowerShell):**

```powershell
.\scripts\deploy.ps1 -Username "Drona-Balasara" -RepoName "dynamic-weather-application"
```

#### Option B: Manual Steps

```bash
# Initialize git
git init

# Add all files
git add .

# Initial commit
git commit -m "feat: initial commit - Dynamic Weather Application"

# Add remote origin (replace with your username if different)
git remote add origin https://github.com/Drona-Balasara/dynamic-weather-application.git

# Push to main branch
git branch -M main
git push -u origin main

# Deploy to GitHub Pages
npm run deploy
```

### Step 6: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** tab
3. Scroll to **Pages** section (left sidebar)
4. Under **Source**, select **"Deploy from a branch"**
5. Select **"gh-pages"** branch
6. Click **Save**

### Step 7: Access Your Live App

Your app will be available at:

```
https://Drona-Balasara.github.io/dynamic-weather-application
```

⏰ **Note:** It may take 5-10 minutes for the site to be live after first deployment.

## 🔄 Future Updates

To update your live app:

```bash
# Make your changes
# Test locally: npm run dev

# Commit and push changes
git add .
git commit -m "feat: your update description"
git push origin main

# Deploy updates
npm run deploy
```

## 🌐 Alternative Deployment Options

### Vercel (Recommended for ease)

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click **"New Project"**
4. Import your repository
5. Deploy automatically!

### Netlify

1. Go to [netlify.com](https://netlify.com)
2. Sign up with GitHub
3. Click **"New site from Git"**
4. Select your repository
5. Deploy automatically!

## 🛠️ Troubleshooting

### Common Issues

**❌ Build Fails**

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**❌ 404 Error on Deployed Site**

- Check if GitHub Pages is enabled
- Verify the correct branch (gh-pages) is selected
- Wait 5-10 minutes for propagation

**❌ Blank Page**

- Check browser console for errors
- Verify the base path in vite.config.ts
- Ensure homepage in package.json is correct

**❌ Git Push Fails**

```bash
# If repository already exists
git remote set-url origin https://github.com/Drona-Balasara/dynamic-weather-application.git
git push -u origin main --force
```

### Debug Commands

```bash
# Check git status
git status

# Check remote URL
git remote -v

# Check build output
npm run build -- --debug

# Test production build locally
npm run preview
```

## 📞 Need Help?

1. **Check the Issues** - Look for similar problems in the repository issues
2. **Create an Issue** - Describe your problem with error messages
3. **Check Documentation** - Review README.md and other docs

## ✅ Success Checklist

- [ ] Repository created on GitHub
- [ ] Configuration updated with your username
- [ ] Dependencies installed
- [ ] Tests passing locally
- [ ] Git initialized and pushed
- [ ] GitHub Pages enabled
- [ ] Site accessible at your GitHub Pages URL
- [ ] All features working (weather data, 3D globe, etc.)

---

🎉 **Congratulations!** Your Dynamic Weather Application is now live!

Share your creation:

- Tweet about it with #DynamicWeatherApp
- Add it to your portfolio
- Show it to friends and family

**Your live app:** `https://Drona-Balasara.github.io/dynamic-weather-application`
