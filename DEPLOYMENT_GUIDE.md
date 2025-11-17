# Deployment Guide - Real Estate Proposal Automation

## 🌐 Current Deployment Status

### ✅ Sandbox Environment (Active)
- **URL**: https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai
- **Status**: Running on PM2
- **Database**: Local D1 SQLite
- **Purpose**: Development and testing

### ⏳ Production Deployment Options

## Option 1: Deploy to Cloudflare Pages (Recommended)

### Prerequisites
1. Cloudflare account (free tier available)
2. Wrangler CLI installed and authenticated
3. GitHub repository (optional but recommended)

### Step 1: Create Production D1 Database

```bash
# Create production database
cd /home/user/webapp
npx wrangler d1 create webapp-production

# Output will show:
# ✅ Successfully created DB 'webapp-production' in region EEUR
# 
# [[d1_databases]]
# binding = "DB"
# database_name = "webapp-production"
# database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

### Step 2: Update wrangler.jsonc

Copy the `database_id` from the output and update `wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "webapp",
  "main": "src/index.tsx",
  "compatibility_date": "2025-11-17",
  "pages_build_output_dir": "./dist",
  "compatibility_flags": ["nodejs_compat"],
  
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "webapp-production",
      "database_id": "your-actual-database-id-here"
    }
  ]
}
```

### Step 3: Apply Migrations to Production Database

```bash
# Apply migrations to production
npm run db:migrate:prod

# Verify migrations
npx wrangler d1 execute webapp-production --command="SELECT name FROM sqlite_master WHERE type='table'"
```

### Step 4: Build the Application

```bash
# Clean build
rm -rf dist/
npm run build

# Verify dist directory
ls -la dist/
```

Expected output:
- `dist/_worker.js` - Compiled Hono application
- `dist/_routes.json` - Routing configuration
- `dist/static/` - Static assets

### Step 5: Create Cloudflare Pages Project

```bash
# Create project (first time only)
npx wrangler pages project create webapp \
  --production-branch main \
  --compatibility-date 2025-11-17
```

### Step 6: Deploy to Cloudflare Pages

```bash
# Deploy to production
npm run deploy:prod

# Or manually:
npm run build
npx wrangler pages deploy dist --project-name webapp
```

Expected output:
```
✨ Success! Uploaded 3 files (2 seconds)

✨ Deployment complete! Take a peek over at https://webapp.pages.dev
```

### Step 7: Configure Custom Domain (Optional)

```bash
# Add custom domain
npx wrangler pages domain add yourdomain.com --project-name webapp

# Or subdomain
npx wrangler pages domain add proposals.yourdomain.com --project-name webapp
```

### Step 8: Set Environment Variables (If Needed)

```bash
# Add secrets
npx wrangler pages secret put API_KEY --project-name webapp
npx wrangler pages secret put SMTP_PASSWORD --project-name webapp

# List secrets
npx wrangler pages secret list --project-name webapp
```

## Option 2: Deploy to GitHub + Cloudflare Pages (Recommended for Teams)

### Benefits
- Automatic deployments on git push
- Version control and rollback
- Collaboration with team members
- CI/CD integration

### Step 1: Setup GitHub Repository

```bash
cd /home/user/webapp

# Initialize git (already done)
git status

# Add remote repository
git remote add origin https://github.com/your-username/real-estate-proposals.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 2: Connect Cloudflare Pages to GitHub

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to **Workers & Pages** → **Create Application** → **Pages**
3. Click **Connect to Git**
4. Select your GitHub repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/`
6. Add environment bindings:
   - D1 Database: Select your production database
7. Click **Save and Deploy**

### Step 3: Configure Automatic Deployments

Every push to `main` branch will automatically:
1. Build the application
2. Run tests (if configured)
3. Deploy to production
4. Generate preview URLs for branches

## Option 3: Self-Hosted Deployment

### Using PM2 (Current Setup)

**Note**: This is suitable for VPS/dedicated servers but NOT recommended for production.

```bash
# Install PM2 globally (on production server)
npm install -g pm2

# Clone repository
git clone https://github.com/your-username/real-estate-proposals.git
cd real-estate-proposals

# Install dependencies
npm install

# Build application
npm run build

# Apply migrations
npm run db:migrate:local

# Start with PM2
pm2 start ecosystem.config.cjs

# Setup PM2 startup
pm2 startup
pm2 save

# Configure nginx reverse proxy
# Example nginx config:
server {
    listen 80;
    server_name proposals.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Using Docker

```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "dev:sandbox"]
```

```bash
# Build Docker image
docker build -t real-estate-proposals .

# Run container
docker run -p 3000:3000 -d real-estate-proposals
```

## Post-Deployment Checklist

### ✅ Verification Steps

1. **Test Homepage**
   ```bash
   curl https://your-deployment-url.pages.dev
   ```

2. **Test API Endpoints**
   ```bash
   # List projects
   curl https://your-deployment-url.pages.dev/api/projects
   
   # Check database connection
   curl https://your-deployment-url.pages.dev/api/proposals
   ```

3. **Test File Uploads**
   - Navigate to Create Project tab
   - Upload sample PDF and CSV
   - Verify project creation

4. **Test Proposal Generation**
   - Select project
   - Enter unit code
   - Search and generate proposal
   - Verify download

5. **Check Database**
   ```bash
   # Query production database
   npx wrangler d1 execute webapp-production \
     --command="SELECT COUNT(*) as count FROM projects"
   ```

### 📊 Monitoring Setup

1. **Enable Cloudflare Analytics**
   - Go to Cloudflare Dashboard
   - Navigate to your Pages project
   - Enable **Web Analytics**

2. **Setup Alerts**
   - Configure email alerts for:
     - Failed deployments
     - High error rates
     - Database issues

3. **Log Monitoring**
   ```bash
   # View production logs
   npx wrangler pages logs webapp
   ```

## Maintenance & Updates

### Regular Updates

```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm install

# Build
npm run build

# Deploy
npm run deploy:prod
```

### Database Migrations

```bash
# Create new migration
echo "-- Migration description" > migrations/0002_new_feature.sql

# Apply to production
npm run db:migrate:prod

# Verify
npx wrangler d1 execute webapp-production \
  --command="SELECT * FROM sqlite_master WHERE type='table'"
```

### Backup Database

```bash
# Export production database
npx wrangler d1 export webapp-production --output=backup.sql

# Import to local for testing
sqlite3 .wrangler/state/v3/d1/your-db.sqlite < backup.sql
```

## Troubleshooting

### Issue: Deployment fails with build errors

**Solution:**
```bash
# Clear node_modules and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Issue: Database not accessible

**Solution:**
1. Verify database_id in wrangler.jsonc
2. Check D1 binding is correct
3. Ensure migrations are applied:
   ```bash
   npm run db:migrate:prod
   ```

### Issue: Static files 404

**Solution:**
1. Verify dist/static/ exists after build
2. Check serveStatic path in src/index.tsx
3. Rebuild and redeploy

### Issue: CORS errors

**Solution:**
- Already configured in src/index.tsx
- Verify `cors()` middleware is applied to `/api/*` routes

## Performance Optimization

### 1. Enable Cloudflare Caching

Add caching headers in src/index.tsx:

```typescript
app.use('/static/*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'public, max-age=31536000, immutable')
})
```

### 2. Optimize CSV Processing

For large CSV files, consider:
- Pagination in frontend
- Server-side filtering
- CSV indexing

### 3. Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX IF NOT EXISTS idx_projects_created ON projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_proposals_unit_code ON proposals(unit_code);
```

## Security Considerations

### 1. File Upload Security

- Limit file sizes (already configured in browser)
- Validate file types
- Scan for malware (if using external service)

### 2. Database Security

- Use parameterized queries (already implemented)
- Regular backups
- Access control via Cloudflare

### 3. API Rate Limiting

Consider adding rate limiting:

```typescript
import { rateLimiter } from 'hono-rate-limiter'

app.use('/api/*', rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
}))
```

## Cost Estimates

### Cloudflare Pages (Free Tier)
- 500 builds per month
- Unlimited bandwidth
- Unlimited requests
- 100,000 D1 reads/day
- 50,000 D1 writes/day

### Cloudflare Pages (Pro Tier - $20/month)
- 5,000 builds per month
- Advanced analytics
- Priority support

**Estimated costs for typical usage:**
- **Free tier**: Suitable for up to 100 proposals/day
- **Pro tier**: Suitable for up to 1000 proposals/day

## Support & Documentation

- **Cloudflare Docs**: https://developers.cloudflare.com/pages
- **Hono Docs**: https://hono.dev
- **D1 Docs**: https://developers.cloudflare.com/d1
- **Community Discord**: https://discord.gg/cloudflare-dev

## Rollback Procedure

### Rollback to Previous Deployment

```bash
# View deployment history
npx wrangler pages deployments list --project-name webapp

# Rollback to specific deployment
npx wrangler pages deployments rollback <deployment-id> --project-name webapp
```

### Emergency Rollback

1. Go to Cloudflare Dashboard
2. Navigate to Workers & Pages → webapp
3. Click on Deployments
4. Select previous successful deployment
5. Click "Rollback to this deployment"

---

## 🎉 Deployment Complete!

Your Real Estate Proposal Automation platform is now deployed and ready to use!

**Next steps:**
1. Share the URL with your team
2. Create your first production project
3. Generate proposals for real clients
4. Monitor usage and performance
5. Gather feedback and iterate

For any issues, refer to the troubleshooting section or check the application logs.
