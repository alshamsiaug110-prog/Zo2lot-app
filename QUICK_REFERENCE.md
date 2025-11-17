# 🚀 Quick Reference Card - Real Estate Proposal Automation

## 📍 Essential URLs

- **Live Application**: https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai
- **Project Location**: `/home/user/webapp`
- **Documentation**: See README.md, USAGE_GUIDE.md, DEPLOYMENT_GUIDE.md

## 🎯 Quick Actions

### Create a Project (3 Steps)
1. Click **"Create Project"** tab
2. Fill form: Name + Upload PDF + Upload CSV + Mapping JSON
3. Click **"Create Project"** button

### Generate a Proposal (4 Steps)
1. Click **"Generate Proposal"** tab
2. Select project from dropdown
3. Enter unit code (e.g., VLA, THL, CLS)
4. Click **"Search Units"** → Select unit → **"Generate Proposal"**

### View History
1. Click **"History"** tab
2. Browse all generated proposals

## 🔧 Developer Commands

```bash
# Start/Restart
cd /home/user/webapp
fuser -k 3000/tcp 2>/dev/null || true
pm2 start ecosystem.config.cjs

# Check Status
pm2 status
pm2 logs --nostream

# Stop
pm2 delete webapp

# Database
npm run db:migrate:local    # Apply migrations
npm run db:console:local    # Access database

# Build
npm run build

# Deploy
npm run deploy:prod
```

## 📊 API Endpoints Cheat Sheet

```bash
# Projects
GET    /api/projects              # List all
GET    /api/projects/:id          # Get one
POST   /api/projects              # Create (FormData)
PUT    /api/projects/:id/mapping  # Update mapping
DELETE /api/projects/:id          # Delete

# Proposals
POST   /api/projects/:id/query    # Search units
POST   /api/projects/:id/generate # Generate proposal
GET    /api/proposals             # List history
```

## 🗺️ Mapping Configuration Template

```json
{
  "mappings": {
    "UNIT_CODE": {
      "csv_type": "CSV_TYPE_VALUE",
      "dev_name": "Development Name",
      "fields": {
        "BUA": "BUA with Terraces",
        "Bedrooms": "No.Bedrooms",
        "Price": "Final Price",
        "Delivery": "Delivery Date"
      }
    }
  }
}
```

## 📦 CSV Required Columns

**Must Have:**
- Unit Number
- Type
- Dev Name
- BUA with Terraces
- No.Bedrooms
- Final Price
- Delivery Date
- Status

**Optional:**
- Land, Garden, Roof Area
- Floor, Type 3, Type 4
- Maid Room, Driver Room, Touristic Status

## 🎨 UI Navigation

```
┌─────────────────────────────────────────┐
│  Real Estate Proposal Automation        │
│  [Projects] [Create] [Generate] [History]│
└─────────────────────────────────────────┘

Projects    → View/Edit/Delete projects
Create      → Upload new project
Generate    → Search & generate proposals
History     → View past proposals
```

## 🔥 Common Unit Codes

From your CSV:
- **VLA** → The Una Villa (VSV)
- **VLB** → The Nexus Villa (VUV)
- **TWLA** → The Duo Villa (VAV)
- **THL** → The Nexus Villa (VUV)
- **CLS** → The Solus Chalet (VSC)
- **VL1** → The Ripa Residences 01
- **VL2** → The Ripa Residences 02

## ⚡ Troubleshooting Quick Fixes

### App Not Loading
```bash
pm2 restart webapp
```

### Database Issues
```bash
npm run db:migrate:local
pm2 restart webapp
```

### Port in Use
```bash
fuser -k 3000/tcp
pm2 start ecosystem.config.cjs
```

### Build Errors
```bash
rm -rf node_modules dist
npm install
npm run build
```

## 📝 File Locations

```
webapp/
├── src/index.tsx              → Backend API
├── public/static/app.js       → Frontend logic
├── migrations/*.sql           → Database schema
├── ecosystem.config.cjs       → PM2 config
├── wrangler.jsonc            → Cloudflare config
└── demo/                     → Sample files
```

## 🎯 Testing Checklist

- [ ] Application loads at localhost:3000
- [ ] Can create new project
- [ ] Can upload PDF and CSV files
- [ ] Can search for units by code
- [ ] Can generate and download proposal
- [ ] Can view proposal history
- [ ] Can edit mapping configuration
- [ ] Can delete projects

## 📞 Support Resources

| Resource | Location |
|----------|----------|
| User Guide | USAGE_GUIDE.md |
| Deployment | DEPLOYMENT_GUIDE.md |
| Technical Docs | README.md |
| Project Overview | PROJECT_SUMMARY.md |
| This Card | QUICK_REFERENCE.md |

## 🚀 Production Deployment

```bash
# 1. Create D1 database
npx wrangler d1 create webapp-production

# 2. Update wrangler.jsonc with database_id

# 3. Apply migrations
npm run db:migrate:prod

# 4. Deploy
npm run deploy:prod
```

## 💡 Pro Tips

1. **Keep unit codes short**: 3-5 characters ideal
2. **Backup CSV regularly**: Database stores copy
3. **Test mapping first**: Use small CSV for testing
4. **Use consistent naming**: Makes searching easier
5. **Check proposal before sending**: Review all details

## 🎓 Key Concepts

- **Project**: Container for brochure + CSV + mapping
- **Mapping**: Links unit codes to CSV data
- **Unit Code**: Short identifier (VLA, THL, etc.)
- **Proposal**: Generated document with unit details
- **History**: Audit trail of all proposals

## 📱 Mobile Access

The application is responsive and works on:
- Desktop browsers (Chrome, Firefox, Safari, Edge)
- Tablet browsers
- Mobile browsers (with reduced features)

---

## 🎉 Ready to Go!

1. **Access**: https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai
2. **Create** your first project
3. **Generate** your first proposal
4. **Share** with your team

**Questions?** Check the detailed guides in the documentation files.

---

**Print this page for quick reference while using the application!**
