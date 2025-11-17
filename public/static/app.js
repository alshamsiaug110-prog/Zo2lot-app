// Tab navigation
function showTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.add('hidden');
  });
  
  // Remove active styles from all buttons
  document.querySelectorAll('[id^="tab-"]').forEach(btn => {
    btn.classList.remove('bg-white', 'shadow');
    btn.classList.add('hover:bg-white', 'hover:shadow');
  });
  
  // Show selected tab
  document.getElementById(`content-${tabName}`).classList.remove('hidden');
  
  // Add active styles to selected button
  const activeBtn = document.getElementById(`tab-${tabName}`);
  activeBtn.classList.add('bg-white', 'shadow');
  activeBtn.classList.remove('hover:bg-white', 'hover:shadow');
  
  // Load data based on tab
  if (tabName === 'projects') {
    loadProjects();
  } else if (tabName === 'history') {
    loadHistory();
  } else if (tabName === 'generate') {
    loadProjectsForDropdown();
  }
}

// Load projects list
async function loadProjects() {
  try {
    const response = await axios.get('/api/projects');
    const projects = response.data.projects;
    
    const container = document.getElementById('projects-list');
    
    if (projects.length === 0) {
      container.innerHTML = `
        <div class="text-center text-gray-500 py-12">
          <i class="fas fa-folder-open text-6xl mb-4 text-gray-300"></i>
          <p class="text-xl">No projects yet</p>
          <p class="mt-2">Create your first project to get started</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = projects.map(project => `
      <div class="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <h3 class="text-xl font-bold text-gray-800 mb-2">
              <i class="fas fa-folder text-blue-600 mr-2"></i>
              ${project.name}
            </h3>
            <div class="space-y-2 text-sm text-gray-600">
              <p><i class="fas fa-file-pdf text-red-500 mr-2"></i><strong>Brochure:</strong> ${project.brochure_filename}</p>
              <p><i class="fas fa-file-csv text-green-500 mr-2"></i><strong>CSV:</strong> ${project.csv_filename}</p>
              <p><i class="fas fa-clock text-gray-400 mr-2"></i><strong>Created:</strong> ${new Date(project.created_at).toLocaleDateString()}</p>
            </div>
          </div>
          <div class="flex space-x-2">
            <button onclick="editMapping('${project.id}')" 
              class="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition duration-200">
              <i class="fas fa-edit"></i> Edit Mapping
            </button>
            <button onclick="deleteProject('${project.id}')" 
              class="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition duration-200">
              <i class="fas fa-trash"></i> Delete
            </button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading projects:', error);
    showStatus('projects-list', 'error', 'Failed to load projects: ' + error.message);
  }
}

// Load projects for dropdown in generate tab
async function loadProjectsForDropdown() {
  try {
    const response = await axios.get('/api/projects');
    const projects = response.data.projects;
    
    const dropdown = document.getElementById('generate-project');
    dropdown.innerHTML = '<option value="">-- Select a project --</option>' +
      projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  } catch (error) {
    console.error('Error loading projects for dropdown:', error);
  }
}

// Create project
document.getElementById('create-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const name = document.getElementById('project-name').value;
  const brochureFile = document.getElementById('brochure-file').files[0];
  const csvFile = document.getElementById('csv-file').files[0];
  const mappingConfig = document.getElementById('mapping-config').value;
  
  // Validate JSON
  try {
    JSON.parse(mappingConfig);
  } catch (error) {
    showStatus('create-status', 'error', 'Invalid JSON in mapping configuration');
    return;
  }
  
  const formData = new FormData();
  formData.append('name', name);
  formData.append('brochure', brochureFile);
  formData.append('csv', csvFile);
  formData.append('mapping_config', mappingConfig);
  
  showStatus('create-status', 'info', 'Creating project...');
  
  try {
    const response = await axios.post('/api/projects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    
    showStatus('create-status', 'success', 'Project created successfully!');
    
    // Reset form
    document.getElementById('create-form').reset();
    
    // Switch to projects tab
    setTimeout(() => {
      showTab('projects');
    }, 1500);
  } catch (error) {
    console.error('Error creating project:', error);
    showStatus('create-status', 'error', 'Failed to create project: ' + (error.response?.data?.error || error.message));
  }
});

// Query unit data
async function queryUnit() {
  const projectId = document.getElementById('generate-project').value;
  const unitCode = document.getElementById('unit-code').value.trim().toUpperCase();
  
  if (!projectId) {
    showStatus('generate-status', 'error', 'Please select a project');
    return;
  }
  
  if (!unitCode) {
    showStatus('generate-status', 'error', 'Please enter a unit code');
    return;
  }
  
  showStatus('generate-status', 'info', 'Searching for units...');
  
  try {
    const response = await axios.post(`/api/projects/${projectId}/query`, { unit_code: unitCode });
    const { units, mapping } = response.data;
    
    showStatus('generate-status', 'success', `Found ${units.length} matching units`);
    
    // Display units
    const resultsDiv = document.getElementById('query-results');
    const unitsListDiv = document.getElementById('units-list');
    
    resultsDiv.classList.remove('hidden');
    
    unitsListDiv.innerHTML = units.map((unit, index) => `
      <div class="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200">
        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p class="text-sm text-gray-600">Unit Number</p>
            <p class="font-bold text-lg">${unit['Unit Number']}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Type</p>
            <p class="font-bold">${unit['Type 3'] || unit['Type 4'] || 'N/A'}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">BUA</p>
            <p class="font-bold">${unit['BUA with Terraces']} sqm</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Bedrooms</p>
            <p class="font-bold">${unit['No.Bedrooms']}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Price</p>
            <p class="font-bold text-green-600">${unit['Final Price']} EGP</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Delivery</p>
            <p class="font-bold">${unit['Delivery Date']}</p>
          </div>
        </div>
        
        <div class="grid grid-cols-3 gap-4 mb-4 text-sm">
          <div>
            <p class="text-gray-600">Land</p>
            <p class="font-semibold">${unit['Land'] || 0} sqm</p>
          </div>
          <div>
            <p class="text-gray-600">Garden</p>
            <p class="font-semibold">${unit['Garden'] || 0} sqm</p>
          </div>
          <div>
            <p class="text-gray-600">Roof Area</p>
            <p class="font-semibold">${unit['Roof Area'] || 0} sqm</p>
          </div>
        </div>
        
        <div class="mb-4 text-sm">
          <p class="text-gray-600">Floor</p>
          <p class="font-semibold">${unit['Floor']}</p>
        </div>
        
        <div class="flex space-x-2 text-sm mb-4">
          <span class="px-3 py-1 rounded-full ${unit['Maid Room'] === 'Yes' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}">
            <i class="fas fa-user-tie mr-1"></i>Maid Room: ${unit['Maid Room']}
          </span>
          <span class="px-3 py-1 rounded-full ${unit['Touristic Status'] === 'Yes' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}">
            <i class="fas fa-umbrella-beach mr-1"></i>Touristic: ${unit['Touristic Status']}
          </span>
          <span class="px-3 py-1 rounded-full ${unit['Status'] === 'Available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
            <i class="fas fa-circle mr-1"></i>${unit['Status']}
          </span>
        </div>
        
        <button onclick="generateProposal('${projectId}', '${unitCode}', ${index})" 
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200">
          <i class="fas fa-file-download mr-2"></i>
          Generate Proposal for This Unit
        </button>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error querying unit:', error);
    showStatus('generate-status', 'error', 'Failed to query unit: ' + (error.response?.data?.error || error.message));
    document.getElementById('query-results').classList.add('hidden');
  }
}

// Generate proposal
window.unitsData = [];

async function generateProposal(projectId, unitCode, unitIndex) {
  try {
    // Get the unit data from the query results
    const response = await axios.post(`/api/projects/${projectId}/query`, { unit_code: unitCode });
    const selectedUnit = response.data.units[unitIndex];
    
    showStatus('generate-status', 'info', 'Generating proposal...');
    
    const genResponse = await axios.post(`/api/projects/${projectId}/generate`, {
      unit_code: unitCode,
      selected_unit: selectedUnit
    });
    
    // Create a downloadable summary document
    const proposalData = {
      proposal_id: genResponse.data.proposal_id,
      unit_code: unitCode,
      unit_data: selectedUnit,
      generated_at: new Date().toLocaleString()
    };
    
    // Create text content
    const textContent = `
REAL ESTATE PROPOSAL
====================

Proposal ID: ${proposalData.proposal_id}
Generated: ${proposalData.generated_at}
Unit Code: ${unitCode}

UNIT DETAILS
============
Unit Number: ${selectedUnit['Unit Number']}
Development: ${selectedUnit['Dev Name']}
Type: ${selectedUnit['Type 3'] || selectedUnit['Type 4']}

SPECIFICATIONS
==============
BUA with Terraces: ${selectedUnit['BUA with Terraces']} sqm
Land Area: ${selectedUnit['Land']} sqm
Garden: ${selectedUnit['Garden']} sqm
Roof Area: ${selectedUnit['Roof Area']} sqm
Bedrooms: ${selectedUnit['No.Bedrooms']}
Floor: ${selectedUnit['Floor']}

AMENITIES
=========
Maid Room: ${selectedUnit['Maid Room']}
Driver Room: ${selectedUnit['Driver Room']}
Touristic Status: ${selectedUnit['Touristic Status']}

FINANCIAL DETAILS
=================
Final Price: ${selectedUnit['Final Price']} EGP
Delivery Date: ${selectedUnit['Delivery Date']}
Status: ${selectedUnit['Status']}

NOTES
=====
This is an automated proposal generated by the Real Estate Proposal Automation System.
For detailed floor plans and images, please refer to the original brochure.
All specifications are subject to final verification.

====================
End of Proposal
====================
    `.trim();
    
    // Create downloadable file
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `proposal_${unitCode}_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showStatus('generate-status', 'success', 'Proposal generated and downloaded successfully!');
  } catch (error) {
    console.error('Error generating proposal:', error);
    showStatus('generate-status', 'error', 'Failed to generate proposal: ' + (error.response?.data?.error || error.message));
  }
}

// Load history
async function loadHistory() {
  try {
    const response = await axios.get('/api/proposals');
    const proposals = response.data.proposals;
    
    const container = document.getElementById('history-list');
    
    if (proposals.length === 0) {
      container.innerHTML = `
        <div class="text-center text-gray-500 py-12">
          <i class="fas fa-file-alt text-6xl mb-4 text-gray-300"></i>
          <p class="text-xl">No proposals generated yet</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = proposals.map(proposal => {
      const unitData = JSON.parse(proposal.unit_data);
      return `
        <div class="border border-gray-200 rounded-lg p-6 hover:shadow-md transition duration-200">
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <h3 class="text-xl font-bold text-gray-800 mb-2">
                <i class="fas fa-file-pdf text-red-500 mr-2"></i>
                ${proposal.project_name} - ${proposal.unit_code}
              </h3>
              <div class="space-y-2 text-sm text-gray-600">
                <p><strong>Unit:</strong> ${unitData['Unit Number']}</p>
                <p><strong>Type:</strong> ${unitData['Type 3'] || unitData['Type 4']}</p>
                <p><strong>Price:</strong> ${unitData['Final Price']} EGP</p>
                <p><i class="fas fa-clock text-gray-400 mr-2"></i><strong>Generated:</strong> ${new Date(proposal.created_at).toLocaleString()}</p>
              </div>
            </div>
            <button onclick="viewProposalDetails('${proposal.id}')" 
              class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition duration-200">
              <i class="fas fa-eye"></i> View Details
            </button>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Error loading history:', error);
    showStatus('history-list', 'error', 'Failed to load history: ' + error.message);
  }
}

// View proposal details
function viewProposalDetails(proposalId) {
  alert('Viewing proposal details for: ' + proposalId + '\n\nThis feature would show detailed proposal information and allow re-downloading.');
}

// Edit mapping
async function editMapping(projectId) {
  try {
    const response = await axios.get(`/api/projects/${projectId}`);
    const project = response.data.project;
    
    const newMapping = prompt('Edit Mapping Configuration (JSON):', project.mapping_config);
    
    if (newMapping === null) return; // User cancelled
    
    // Validate JSON
    try {
      JSON.parse(newMapping);
    } catch (error) {
      alert('Invalid JSON format');
      return;
    }
    
    await axios.put(`/api/projects/${projectId}/mapping`, {
      mapping_config: newMapping
    });
    
    alert('Mapping configuration updated successfully!');
    loadProjects();
  } catch (error) {
    console.error('Error editing mapping:', error);
    alert('Failed to edit mapping: ' + (error.response?.data?.error || error.message));
  }
}

// Delete project
async function deleteProject(projectId) {
  if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
    return;
  }
  
  try {
    await axios.delete(`/api/projects/${projectId}`);
    alert('Project deleted successfully!');
    loadProjects();
  } catch (error) {
    console.error('Error deleting project:', error);
    alert('Failed to delete project: ' + (error.response?.data?.error || error.message));
  }
}

// Show status message
function showStatus(elementId, type, message) {
  const element = document.getElementById(elementId);
  element.classList.remove('hidden');
  
  const colors = {
    success: 'bg-green-100 border-green-400 text-green-700',
    error: 'bg-red-100 border-red-400 text-red-700',
    info: 'bg-blue-100 border-blue-400 text-blue-700'
  };
  
  const icons = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    info: 'fa-info-circle'
  };
  
  element.className = `mt-6 p-4 rounded-lg border ${colors[type]}`;
  element.innerHTML = `
    <i class="fas ${icons[type]} mr-2"></i>
    ${message}
  `;
  
  // Auto-hide success messages after 5 seconds
  if (type === 'success') {
    setTimeout(() => {
      element.classList.add('hidden');
    }, 5000);
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  showTab('projects');
});
