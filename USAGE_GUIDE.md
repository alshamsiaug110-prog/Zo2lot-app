# Real Estate Proposal Automation - Quick Start Guide

## 🚀 Access Your Application

**Live Demo URL:** https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai

## 📋 Quick Start Tutorial

### Step 1: Create Your First Project

1. **Navigate to the application** and click on the **"Create Project"** tab
2. **Fill in the project details:**
   - **Project Name**: Enter a descriptive name (e.g., "Jefaira Vaya Project")
   - **Brochure PDF**: Upload your property brochure PDF
   - **Inventory CSV**: Upload your inventory CSV file
   - **Mapping Configuration**: Review the pre-filled JSON configuration

3. **Mapping Configuration Explanation:**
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

   **What this means:**
   - When you search for unit code **"VLA"**, the system will:
     - Look for rows where the **Type** column = "VSV"
     - AND the **Dev Name** column = "The Una Villa"
     - Extract data from the specified CSV columns

4. **Click "Create Project"** - The project will be saved to the database

### Step 2: Generate Your First Proposal

1. **Click on "Generate Proposal"** tab
2. **Select your project** from the dropdown menu
3. **Enter a unit code** (Examples: VLA, VLB, TWLA, THL, CLS, VL1, VL2)
4. **Click "Search Units"**

The system will:
- Parse your CSV data
- Find all matching units based on your mapping configuration
- Display detailed information for each matching unit

### Step 3: Review Unit Details

For each matched unit, you'll see:

#### Basic Information
- **Unit Number**: Specific identifier (e.g., JF11-VSV-001)
- **Type**: Property type (e.g., One-Sided Villa)
- **Development Name**: Project name

#### Specifications
- **BUA (Built-Up Area)**: Total interior space in sqm
- **Land Area**: Total land in sqm
- **Garden**: Garden area in sqm
- **Roof Area**: Roof terrace area in sqm
- **Bedrooms**: Number of bedrooms
- **Floor**: Floor configuration

#### Amenities
- **Maid Room**: Yes/No
- **Driver Room**: Yes/No
- **Touristic Status**: Yes/No

#### Financial Details
- **Price**: Final price in EGP
- **Delivery Date**: Expected delivery timeframe
- **Status**: Availability status

### Step 4: Download Your Proposal

1. **Review the unit details** carefully
2. **Click "Generate Proposal for This Unit"**
3. **A text file will download automatically** containing:
   - Proposal ID
   - Generated timestamp
   - Complete unit specifications
   - Financial details
   - Professional formatting

The proposal is also saved to your history for future reference.

### Step 5: View Proposal History

1. **Click on "History"** tab
2. **View all previously generated proposals**
3. **See details** including:
   - Project name
   - Unit code
   - Generation date
   - Quick preview of key information

## 📊 Sample Data from Your CSV

Here's what the system expects in your CSV file:

```csv
Serial No.,Plot Number,Building Number,Unit Number,Type,Dev Name,Type 3,Type 4,BUA with Terraces,Land,Garden,Roof Area,No.Bedrooms,Floor,Maid Room,Driver Room,Touristic Status,Status,Final Price,Delivery Date
1,1,JF11-VSV-001,JF11-VSV-001,VSV,The Una Villa,One-Sided Villa,One-Sided Villa,191,225,0,46,4,Ground + First + Penthouse,Yes,No,Yes,Available,"20,012,000",4 Years
```

### Required CSV Columns:
- **Unit Number**: Unique identifier for the unit
- **Type**: Unit type code (used for mapping)
- **Dev Name**: Development name (used for mapping)
- **BUA with Terraces**: Built-up area
- **No.Bedrooms**: Number of bedrooms
- **Final Price**: Price in local currency
- **Delivery Date**: Expected delivery
- **Status**: Availability (Available, Sold, Reserved)

### Optional CSV Columns:
- Land, Garden, Roof Area
- Floor, Type 3, Type 4
- Maid Room, Driver Room, Touristic Status

## 🔧 Managing Your Projects

### Edit Mapping Configuration
If you need to update the mapping:
1. Go to **"Projects"** tab
2. Find your project
3. Click **"Edit Mapping"**
4. Update the JSON configuration
5. Changes are saved immediately

### Delete a Project
1. Go to **"Projects"** tab
2. Find your project
3. Click **"Delete"**
4. Confirm deletion
5. Project and all associated proposals will be removed

## 🎯 Mapping Configuration Examples

### Example 1: Simple Villa Mapping
```json
{
  "mappings": {
    "VILLA": {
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

### Example 2: Multiple Unit Types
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
    },
    "THL": {
      "csv_type": "VUV",
      "dev_name": "The Nexus Villa",
      "fields": {
        "BUA": "BUA with Terraces",
        "Bedrooms": "No.Bedrooms",
        "Price": "Final Price",
        "Delivery": "Delivery Date"
      }
    },
    "CHL": {
      "csv_type": "VSC",
      "dev_name": "The Solus Chalet",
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

## ⚠️ Common Issues & Solutions

### Issue: "Unit code not found in mapping config"
**Solution**: Make sure the unit code you entered matches a key in your mapping configuration exactly (case-sensitive).

### Issue: "No units found matching the criteria"
**Solution**: 
1. Check that your CSV has rows where Type = csv_type AND Dev Name = dev_name
2. Verify the CSV column names match your mapping configuration
3. Make sure data is in the correct format

### Issue: CSV upload fails
**Solution**:
1. Ensure your file is in .csv format
2. Check that required columns exist
3. Verify there are no special characters causing parsing issues

### Issue: Proposal download doesn't start
**Solution**:
1. Check browser popup blocker settings
2. Ensure JavaScript is enabled
3. Try a different browser

## 📞 API Testing with cURL

You can also interact with the API directly:

```bash
# List all projects
curl https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai/api/projects

# Query a unit (replace PROJECT_ID with actual ID)
curl -X POST https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai/api/projects/PROJECT_ID/query \
  -H "Content-Type: application/json" \
  -d '{"unit_code": "VLA"}'

# View proposal history
curl https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai/api/proposals
```

## 🎨 User Interface Features

### Navigation Tabs
- **Projects**: View and manage all your projects
- **Create Project**: Upload new projects
- **Generate Proposal**: Search units and create proposals
- **History**: View all generated proposals

### Color Coding
- 🟢 **Green**: Available units, success messages
- 🔴 **Red**: Sold/Unavailable units, error messages
- 🔵 **Blue**: General information, action buttons
- 🟡 **Yellow**: Edit/Warning actions

### Status Indicators
- ✅ **Available**: Unit is ready for sale
- ❌ **Sold**: Unit is no longer available
- 🟡 **Reserved**: Unit is temporarily held

## 💡 Tips for Best Results

1. **Consistent Naming**: Keep unit codes short and memorable (3-5 characters)
2. **Complete Data**: Ensure all important fields in CSV are populated
3. **Regular Updates**: Update CSV data regularly to reflect availability changes
4. **Backup Projects**: Keep original files backed up separately
5. **Test First**: Try with a small CSV file first to verify mapping configuration

## 🚀 Next Steps

Now that you understand the basics:
1. Create your first project with real data
2. Generate a few test proposals
3. Review the proposal history
4. Customize mapping configurations for your specific needs
5. Share the application with your team

## 📚 Additional Resources

- **README.md**: Complete technical documentation
- **API Endpoints**: Detailed in README.md under "Functional Entry URIs"
- **Database Schema**: Available in migrations/0001_initial_schema.sql

## 🎉 You're All Set!

Start creating professional real estate proposals in seconds!

**Application URL**: https://3000-i16rzgvkfzgsdplj80hct-8f57ffe2.sandbox.novita.ai
