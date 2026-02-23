# 🚀 Deployment Guide

This guide covers different deployment options for the Dynamic Weather Application.

## 📋 Prerequisites

Before deploying, ensure you have:

- Built the project: `npm run build`
- All tests passing: `npm run test`
- No linting errors: `npm run lint`

## 🌐 GitHub Pages

### Automatic Deployment (Recommended)

The project includes GitHub Actions for automatic deployment:

1. **Push to main branch**

   ```bash
   git push origin main
   ```

2. **GitHub Actions will automatically:**
   - Install dependencies
   - Run tests
   - Build the project
   - Deploy to GitHub Pages

### Manual Deployment

1. **Install gh-pages**

   ```bash
   npm install --save-dev gh-pages
   ```

2. **Deploy**

   ```bash
   npm run deploy
   ```

3. **Enable GitHub Pages**
   - Go to repository Settings
   - Navigate to Pages section
   - Select `gh-pages` branch as source

## ▲ Vercel

### One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Drona-Balasara/dynamic-weather-application)

### Manual Deployment

1. **Install Vercel CLI**

   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**

   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

### Configuration

The project includes `vercel.json` with optimized settings:

- SPA routing support
- Security headers
- Service worker caching

## 🌊 Netlify

### One-Click Deploy

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/Drona-Balasara/dynamic-weather-application)

### Manual Deployment

1. **Build the project**

   ```bash
   npm run build
   ```

2. **Deploy via Netlify CLI**
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=dist
   ```

### Configuration

The project includes `netlify.toml` with:

- Build settings
- Redirect rules for SPA
- Security headers

## 🐳 Docker

### Dockerfile

```dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Build and Run

```bash
docker build -t dynamic-weather-application .
docker run -p 3000:80 dynamic-weather-application
```

## ☁️ AWS S3 + CloudFront

### 1. Build and Upload

```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name --delete
```

### 2. CloudFront Configuration

- Origin: S3 bucket
- Default root object: `index.html`
- Error pages: redirect 404 to `index.html`

## 🔧 Environment Variables

For production deployments, you may need to set:

```env
NODE_ENV=production
VITE_APP_VERSION=1.0.0
```

## 🛡️ Security Considerations

### Content Security Policy

Add CSP headers for enhanced security:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src 'self' fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.open-meteo.com https://geocoding-api.open-meteo.com;
```

### HTTPS

Always deploy with HTTPS enabled for:

- Geolocation API access
- Service worker functionality
- Security best practices

## 📊 Performance Optimization

### Build Optimization

The project includes optimizations:

- Code splitting
- Tree shaking
- Asset optimization
- Gzip compression

### CDN Configuration

For better performance:

- Enable gzip/brotli compression
- Set appropriate cache headers
- Use HTTP/2
- Enable asset preloading

## 🔍 Monitoring

### Analytics

Consider adding:

- Google Analytics
- Vercel Analytics
- Custom performance monitoring

### Error Tracking

Recommended services:

- Sentry
- LogRocket
- Bugsnag

## 🚨 Troubleshooting

### Common Issues

**Build Fails**

- Check Node.js version (18+)
- Clear node_modules and reinstall
- Check for TypeScript errors

**Routing Issues**

- Ensure SPA redirect rules are configured
- Check base URL in vite.config.ts

**PWA Not Working**

- Verify HTTPS deployment
- Check service worker registration
- Validate manifest.json

**API Errors**

- Verify CORS settings
- Check network connectivity
- Validate API endpoints

### Debug Commands

```bash
# Check build output
npm run build -- --debug

# Analyze bundle size
npm run build -- --analyze

# Test production build locally
npm run preview
```

## 📝 Deployment Checklist

- [ ] Tests passing
- [ ] No linting errors
- [ ] Build successful
- [ ] Environment variables set
- [ ] HTTPS enabled
- [ ] SPA routing configured
- [ ] PWA manifest valid
- [ ] Performance optimized
- [ ] Security headers set
- [ ] Monitoring configured

---

For more help, check the [main README](../README.md) or create an issue.
