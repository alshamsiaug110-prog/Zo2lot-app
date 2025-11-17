# Real Estate Proposal Automation Platform

## Project Overview
- **Name**: Real Estate Proposal Automation
- **Goal**: Automate the creation of professional client-ready real estate proposals by combining brochure PDFs with inventory CSV data
- **Features**: Multi-project management, dynamic unit data lookup, automated proposal generation, proposal history tracking

## URLs
- **Development (Sandbox)**: https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai
- **GitHub**: (Not yet deployed)
- **Production (Cloudflare Pages)**: (Deployment pending)

## Currently Completed Features

### ✅ Core Functionality
1. **Project Management Dashboard**
   - Create and manage multiple real estate projects
   - Upload brochure PDFs and inventory CSV files per project
   - Configure custom mapping between unit codes and CSV data
   - Edit mapping configurations
   - Delete projects with cascade deletion

2. **Mapping Configuration System**
   - JSON-based mapping configuration
   - Maps unit codes (VLA, VLB, TWLA, THL, CLS, VL1, VL2) to CSV types
   - Flexible field mapping for BUA, Bedrooms, Price, Delivery Date
   - Pre-populated default configuration for quick setup

3. **Unit Lookup & Search**
   - Search units by code across all projects
   - Real-time CSV data parsing
   - Multiple unit results display
   - Detailed unit specifications view

4. **Proposal Generation**
   - Generate text-based proposals from selected units
   - Include all unit details: BUA, land, garden, roof area, bedrooms, floor, amenities
   - Financial details with pricing and delivery dates
   - Download proposals as .txt files
   - Save proposal history to database

5. **Proposal History**
   - Track all generated proposals
   - View proposal metadata and creation dates
   - Link proposals to parent projects
   - Quick access to past proposals

### ✅ Technical Features
- **Backend**: Hono framework with TypeScript
- **Database**: Cloudflare D1 (SQLite) for persistent storage
- **File Processing**: CSV parsing with PapaParse, PDF handling with pdf-lib
- **Frontend**: Tailwind CSS, Font Awesome icons, Axios for API calls
- **Deployment**: Cloudflare Pages with edge computing

## Functional Entry URIs (API Endpoints)

### Projects Management
- `GET /api/projects` - List all projects
- `GET /api/projects/:id` - Get single project details
- `POST /api/projects` - Create new project (FormData: name, brochure, csv, mapping_config)
- `PUT /api/projects/:id/mapping` - Update mapping configuration (JSON: mapping_config)
- `DELETE /api/projects/:id` - Delete project and associated proposals

### Unit Query & Proposal Generation
- `POST /api/projects/:id/query` - Query units by code (JSON: unit_code)
- `POST /api/projects/:id/generate` - Generate proposal (JSON: unit_code, selected_unit)

### Proposal History
- `GET /api/proposals` - List all generated proposals with project names

### Frontend
- `GET /` - Main application interface with tabs for Projects, Create, Generate, History

## Data Architecture

### Database Models

**Projects Table:**
```sql
- id: TEXT PRIMARY KEY (UUID)
- name: TEXT NOT NULL
- brochure_filename: TEXT NOT NULL
- brochure_data: TEXT NOT NULL (Base64 encoded PDF)
- csv_filename: TEXT NOT NULL
- csv_data: TEXT NOT NULL (CSV content as text)
- mapping_config: TEXT NOT NULL (JSON string)
- created_at: DATETIME
- updated_at: DATETIME
```

**Proposals Table:**
```sql
- id: TEXT PRIMARY KEY (UUID)
- project_id: TEXT NOT NULL (Foreign Key)
- unit_code: TEXT NOT NULL
- unit_data: TEXT NOT NULL (JSON string)
- created_at: DATETIME
```

### Storage Services
- **Cloudflare D1**: Primary database for projects and proposals
- **In-Memory**: File uploads temporarily stored in memory before base64 encoding
- **Client Storage**: Downloaded proposals saved to user's device

### Data Flow
1. **Upload**: User uploads PDF + CSV → Files encoded/stored in D1 → Mapping config saved
2. **Query**: User enters unit code → Backend parses CSV → Filters by mapping config → Returns matched units
3. **Generate**: User selects unit → Proposal created from unit data → Saved to D1 → Downloaded as .txt file
4. **History**: Backend queries proposals table with JOINed project names → Displays in chronological order

## User Guide

### Getting Started

1. **Access the Application**
   - Open https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai in your browser
   - You'll see the main dashboard with navigation tabs

2. **Create Your First Project**
   - Click "Create Project" tab
   - Enter a project name (e.g., "Ayla Vaya Project")
   - Upload your brochure PDF file
   - Upload your inventory CSV file
   - Review/edit the mapping configuration (JSON format)
   - Click "Create Project"

### Understanding Mapping Configuration

The mapping configuration tells the system how to match unit codes to CSV data:

```json
{
  "mappings": {
    "VLA": { 
      "csv_type": "VSV", 
      "dev_name": "The Una Villa",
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

- **Unit Code** (e.g., "VLA"): The code you'll use to search
- **csv_type**: The value in the "Type" column of your CSV
- **dev_name**: The value in the "Dev Name" column of your CSV
- **fields**: Maps display names to CSV column names

### Generating a Proposal

1. **Navigate to "Generate Proposal" tab**
2. **Select your project** from the dropdown
3. **Enter unit code** (e.g., VLA, TWLA, THL)
4. **Click "Search Units"**
5. **Review available units** - The system shows all matching units with:
   - Unit number and type
   - BUA (Built-Up Area)
   - Bedrooms, land, garden, roof area
   - Price and delivery date
   - Amenities (maid room, touristic status)
   - Availability status
6. **Click "Generate Proposal"** on your desired unit
7. **Download the proposal** - A .txt file will download automatically

### Managing Projects

- **View Projects**: Click "Projects" tab to see all your projects
- **Edit Mapping**: Click "Edit Mapping" to update configuration
- **Delete Project**: Click "Delete" to remove project and all associated proposals

### Viewing History

- Click "History" tab to see all generated proposals
- View proposal details, project names, and creation dates
- Click "View Details" to see complete proposal information

## Features Not Yet Implemented

### High Priority
1. **Enhanced PDF Processing**
   - Extract images from brochure PDFs
   - Extract specific pages based on unit codes
   - Include floor plans and layouts in proposals

2. **Advanced Proposal Templates**
   - Professional PDF generation with styling
   - Word document (.docx) export
   - Custom branding and logos
   - Multiple template options

3. **Image Integration**
   - Display brochure images in unit search results
   - Include property photos in generated proposals
   - Image gallery for each unit type

### Medium Priority
4. **User Authentication**
   - User accounts and login system
   - Project access control
   - Team collaboration features

5. **Enhanced Search**
   - Filter units by price range
   - Filter by number of bedrooms
   - Filter by availability status
   - Advanced search with multiple criteria

6. **Batch Operations**
   - Generate multiple proposals at once
   - Bulk export proposals
   - Compare multiple units side-by-side

7. **Email Integration**
   - Send proposals directly to clients
   - Email templates for proposals
   - Track email opens and downloads

### Low Priority
8. **Analytics Dashboard**
   - Track proposal generation statistics
   - Most viewed unit types
   - Popular price ranges
   - Usage reports

9. **Mobile App**
   - Native mobile application
   - Offline proposal viewing
   - Push notifications

## Recommended Next Steps for Development

### Phase 1: Enhanced PDF Processing (1-2 weeks)
1. Implement PDF image extraction using pdf-lib
2. Create page-to-unit-code mapping system
3. Store extracted images in Cloudflare R2
4. Display images in search results

### Phase 2: Professional Proposal Generation (2-3 weeks)
1. Integrate PDF generation library (pdfmake or similar)
2. Design professional proposal templates
3. Include brochure images in proposals
4. Add Word document export

### Phase 3: User Experience Improvements (1-2 weeks)
1. Add unit comparison feature
2. Implement advanced filtering
3. Create batch proposal generation
4. Add proposal sharing capabilities

### Phase 4: Production Deployment (1 week)
1. Create production D1 database
2. Setup Cloudflare Pages project
3. Configure custom domain
4. Implement user authentication

## Development Workflow

### Local Development (Sandbox)
```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run migrations
npm run db:migrate:local

# Start development server
npm run dev:sandbox

# Access at http://localhost:3000
```

### Database Management
```bash
# Apply migrations locally
npm run db:migrate:local

# Apply migrations to production
npm run db:migrate:prod

# Access local database console
npm run db:console:local

# Access production database console
npm run db:console:prod
```

### Deployment to Cloudflare Pages

**Prerequisites:**
1. Create Cloudflare account
2. Install and authenticate Wrangler CLI
3. Create D1 production database

**Steps:**
```bash
# Create production D1 database
npx wrangler d1 create webapp-production

# Update wrangler.jsonc with database_id

# Apply migrations to production
npm run db:migrate:prod

# Build and deploy
npm run deploy:prod
```

## Project Structure
```
webapp/
├── src/
│   └── index.tsx           # Main Hono application with API routes
├── public/
│   └── static/
│       └── app.js          # Frontend JavaScript
├── migrations/
│   └── 0001_initial_schema.sql  # Database schema
├── ecosystem.config.cjs    # PM2 configuration
├── wrangler.jsonc          # Cloudflare configuration
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## Tech Stack
- **Framework**: Hono 4.x
- **Runtime**: Cloudflare Workers/Pages
- **Database**: Cloudflare D1 (SQLite)
- **Frontend**: Vanilla JavaScript, Tailwind CSS
- **Build Tool**: Vite
- **Process Manager**: PM2 (development)
- **File Processing**: pdf-lib, papaparse

## Deployment Status
- **Sandbox**: ✅ Active (https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai)
- **GitHub**: ❌ Not deployed
- **Cloudflare Pages**: ❌ Not deployed
- **Last Updated**: 2025-11-17

## Support & Documentation
For questions or issues, please refer to:
- Hono Documentation: https://hono.dev
- Cloudflare D1: https://developers.cloudflare.com/d1
- Cloudflare Pages: https://developers.cloudflare.com/pages

## License
MIT License - Feel free to use and modify for your real estate business needs.
