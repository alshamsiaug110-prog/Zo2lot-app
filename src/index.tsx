import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import Papa from 'papaparse'
import { v4 as uuidv4 } from 'uuid'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for all API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// ======================
// API ROUTES
// ======================

// Get all projects
app.get('/api/projects', async (c) => {
  try {
    const db = c.env.DB
    const { results } = await db.prepare('SELECT id, name, brochure_filename, csv_filename, created_at, updated_at FROM projects ORDER BY updated_at DESC').all()
    return c.json({ success: true, projects: results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get single project
app.get('/api/projects/:id', async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const result = await db.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first()
    
    if (!result) {
      return c.json({ success: false, error: 'Project not found' }, 404)
    }
    
    return c.json({ success: true, project: result })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Create new project
app.post('/api/projects', async (c) => {
  try {
    const db = c.env.DB
    const formData = await c.req.formData()
    
    const name = formData.get('name') as string
    const brochureFile = formData.get('brochure') as File
    const csvFile = formData.get('csv') as File
    const mappingConfig = formData.get('mapping_config') as string
    
    if (!name || !brochureFile || !csvFile || !mappingConfig) {
      return c.json({ success: false, error: 'Missing required fields' }, 400)
    }
    
    // Read files as base64
    const brochureBuffer = await brochureFile.arrayBuffer()
    const brochureBase64 = btoa(String.fromCharCode(...new Uint8Array(brochureBuffer)))
    
    const csvText = await csvFile.text()
    
    const id = uuidv4()
    
    await db.prepare(
      'INSERT INTO projects (id, name, brochure_filename, brochure_data, csv_filename, csv_data, mapping_config) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(
      id,
      name,
      brochureFile.name,
      brochureBase64,
      csvFile.name,
      csvText,
      mappingConfig
    ).run()
    
    return c.json({ success: true, project_id: id })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Update project mapping config
app.put('/api/projects/:id/mapping', async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const { mapping_config } = await c.req.json()
    
    await db.prepare(
      'UPDATE projects SET mapping_config = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).bind(mapping_config, id).run()
    
    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Query unit data
app.post('/api/projects/:id/query', async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const { unit_code } = await c.req.json()
    
    const project = await db.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first()
    
    if (!project) {
      return c.json({ success: false, error: 'Project not found' }, 404)
    }
    
    // Parse CSV
    const csvData = Papa.parse(project.csv_data as string, { header: true })
    const mappingConfig = JSON.parse(project.mapping_config as string)
    
    // Find matching unit based on mapping config
    const mapping = mappingConfig.mappings[unit_code]
    if (!mapping) {
      return c.json({ success: false, error: 'Unit code not found in mapping config' }, 404)
    }
    
    // Search in CSV data
    const matchedUnits = csvData.data.filter((row: any) => {
      return row.Type === mapping.csv_type && row['Dev Name'] === mapping.dev_name
    })
    
    if (matchedUnits.length === 0) {
      return c.json({ success: false, error: 'No units found matching the criteria' }, 404)
    }
    
    return c.json({ 
      success: true, 
      units: matchedUnits,
      mapping: mapping,
      brochure_filename: project.brochure_filename
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Generate proposal
app.post('/api/projects/:id/generate', async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const { unit_code, selected_unit } = await c.req.json()
    
    const project = await db.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first()
    
    if (!project) {
      return c.json({ success: false, error: 'Project not found' }, 404)
    }
    
    const proposalId = uuidv4()
    
    // Save proposal
    await db.prepare(
      'INSERT INTO proposals (id, project_id, unit_code, unit_data) VALUES (?, ?, ?, ?)'
    ).bind(proposalId, id, unit_code, JSON.stringify(selected_unit)).run()
    
    return c.json({ 
      success: true, 
      proposal_id: proposalId,
      unit_data: selected_unit
    })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get proposal history
app.get('/api/proposals', async (c) => {
  try {
    const db = c.env.DB
    const { results } = await db.prepare(`
      SELECT p.*, pr.name as project_name 
      FROM proposals p 
      JOIN projects pr ON p.project_id = pr.id 
      ORDER BY p.created_at DESC
    `).all()
    
    return c.json({ success: true, proposals: results })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Delete project
app.delete('/api/projects/:id', async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    
    // Delete proposals first
    await db.prepare('DELETE FROM proposals WHERE project_id = ?').bind(id).run()
    // Delete project
    await db.prepare('DELETE FROM projects WHERE id = ?').bind(id).run()
    
    return c.json({ success: true })
  } catch (error: any) {
    return c.json({ success: false, error: error.message }, 500)
  }
})

// ======================
// FRONTEND
// ======================

app.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Real Estate Proposal Automation</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gray-50 min-h-screen">
    <div class="container mx-auto px-4 py-8">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 mb-8 text-white">
            <h1 class="text-4xl font-bold mb-2">
                <i class="fas fa-building mr-3"></i>
                Real Estate Proposal Automation
            </h1>
            <p class="text-blue-100">Create professional client proposals in seconds</p>
        </div>

        <!-- Navigation Tabs -->
        <div class="mb-8">
            <nav class="flex space-x-4" role="tablist">
                <button onclick="showTab('projects')" id="tab-projects" class="px-6 py-3 font-semibold rounded-lg bg-white shadow">
                    <i class="fas fa-folder-open mr-2"></i>Projects
                </button>
                <button onclick="showTab('create')" id="tab-create" class="px-6 py-3 font-semibold rounded-lg hover:bg-white hover:shadow">
                    <i class="fas fa-plus-circle mr-2"></i>Create Project
                </button>
                <button onclick="showTab('generate')" id="tab-generate" class="px-6 py-3 font-semibold rounded-lg hover:bg-white hover:shadow">
                    <i class="fas fa-file-pdf mr-2"></i>Generate Proposal
                </button>
                <button onclick="showTab('history')" id="tab-history" class="px-6 py-3 font-semibold rounded-lg hover:bg-white hover:shadow">
                    <i class="fas fa-history mr-2"></i>History
                </button>
            </nav>
        </div>

        <!-- Projects Tab -->
        <div id="content-projects" class="tab-content">
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                    <i class="fas fa-folder text-blue-600 mr-2"></i>
                    Your Projects
                </h2>
                <div id="projects-list" class="space-y-4">
                    <div class="text-center text-gray-500 py-8">
                        <i class="fas fa-spinner fa-spin text-3xl mb-4"></i>
                        <p>Loading projects...</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Create Project Tab -->
        <div id="content-create" class="tab-content hidden">
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                    <i class="fas fa-plus-circle text-blue-600 mr-2"></i>
                    Create New Project
                </h2>
                
                <form id="create-form" class="space-y-6">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Project Name
                        </label>
                        <input type="text" id="project-name" required
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="e.g., Ayla Vaya Project">
                    </div>

                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-file-pdf text-red-500 mr-2"></i>
                            Brochure PDF
                        </label>
                        <input type="file" id="brochure-file" accept=".pdf" required
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                        <p class="text-sm text-gray-500 mt-1">Upload the property brochure (PDF format)</p>
                    </div>

                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-file-csv text-green-500 mr-2"></i>
                            Inventory CSV
                        </label>
                        <input type="file" id="csv-file" accept=".csv" required
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                        <p class="text-sm text-gray-500 mt-1">Upload the inventory data (CSV format)</p>
                    </div>

                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-code text-purple-500 mr-2"></i>
                            Mapping Configuration (JSON)
                        </label>
                        <textarea id="mapping-config" rows="12" required
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                            placeholder='Enter mapping configuration...'>{
  "mappings": {
    "VLA": { "csv_type": "VSV", "dev_name": "The Una Villa",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } },
    "VLB": { "csv_type": "VUV", "dev_name": "The Nexus Villa",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } },
    "TWLA": { "csv_type": "VAV", "dev_name": "The Duo Villa",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } },
    "THL": { "csv_type": "VUV", "dev_name": "The Nexus Villa",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } },
    "CLS": { "csv_type": "VSC", "dev_name": "The Solus Chalet",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } },
    "VL1": { "csv_type": "VL1", "dev_name": "The Ripa Residences 01",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } },
    "VL2": { "csv_type": "VL2", "dev_name": "The Ripa Residences 02",
      "fields": { "BUA": "BUA with Terraces", "Bedrooms": "No.Bedrooms", "Price": "Final Price", "Delivery": "Delivery Date" } }
  }
}</textarea>
                        <p class="text-sm text-gray-500 mt-1">Define how unit codes map to CSV data</p>
                    </div>

                    <button type="submit" 
                        class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition duration-200 shadow-lg">
                        <i class="fas fa-save mr-2"></i>
                        Create Project
                    </button>
                </form>

                <div id="create-status" class="mt-6 hidden"></div>
            </div>
        </div>

        <!-- Generate Proposal Tab -->
        <div id="content-generate" class="tab-content hidden">
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                    <i class="fas fa-file-pdf text-blue-600 mr-2"></i>
                    Generate Proposal
                </h2>

                <div class="space-y-6">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Select Project
                        </label>
                        <select id="generate-project" 
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="">-- Select a project --</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Unit Code
                        </label>
                        <input type="text" id="unit-code" 
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., TWLA, VLA, THL">
                    </div>

                    <button onclick="queryUnit()" 
                        class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg transition duration-200 shadow-lg">
                        <i class="fas fa-search mr-2"></i>
                        Search Units
                    </button>
                </div>

                <div id="query-results" class="mt-8 hidden">
                    <h3 class="text-xl font-bold mb-4 text-gray-800">Available Units</h3>
                    <div id="units-list" class="space-y-4"></div>
                </div>

                <div id="generate-status" class="mt-6 hidden"></div>
            </div>
        </div>

        <!-- History Tab -->
        <div id="content-history" class="tab-content hidden">
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-2xl font-bold mb-6 text-gray-800">
                    <i class="fas fa-history text-blue-600 mr-2"></i>
                    Proposal History
                </h2>
                <div id="history-list" class="space-y-4">
                    <div class="text-center text-gray-500 py-8">
                        <i class="fas fa-spinner fa-spin text-3xl mb-4"></i>
                        <p>Loading history...</p>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    <script src="/static/app.js"></script>
</body>
</html>`)
})

export default app
