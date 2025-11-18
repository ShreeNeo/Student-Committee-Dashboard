# Action Dashboard - Customizable Data Management

A powerful, flexible web application for managing data with **fully customizable columns**. Perfect for training dashboards, project tracking, CRM, inventory management, and more.

## 🌟 Features

### Core Features
- ✅ **Dynamic Column Management** - Add, edit, delete, and reorder columns
- ✅ **8 Column Types** - Text, TextArea, Dropdown, Date, Number, Tags, Priority, Status
- ✅ **Drag-and-Drop Reordering** - Intuitive column organization
- ✅ **Template System** - Save and switch between different configurations
- ✅ **Data Import** - Excel/CSV upload and Google Sheets integration
- ✅ **Form Builder** - Generate public forms for data collection
- ✅ **Export to CSV** - Download your data anytime
- ✅ **Bulk Operations** - Edit or delete multiple entries at once
- ✅ **Search & Filter** - Find data quickly
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

### Pre-built Templates
1. **Training Dashboard** - Track training sessions and feedback
2. **Project Tracker** - Manage projects and deliverables
3. **Issue Tracker** - Bug tracking and feature requests
4. **Event Management** - Plan and track events
5. **CRM / Contact Manager** - Manage customer relationships
6. **Inventory Management** - Track stock and orders

## 📋 Requirements

- **Node.js** 16+
- **npm** or **yarn**

No cloud services, no paid APIs, no authentication needed (by default).

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Student-Committee-Dashboard
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Initialize Database & Seed Templates

```bash
cd backend
npm run init-db
node models/seedTemplates.js
```

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# Backend runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:3000
```

### 5. Open the Application

Navigate to **http://localhost:3000** in your browser.

## 📖 User Guide

### Getting Started

#### 1. Select a Template
- Go to **Column Manager** page
- Select a template from the dropdown (e.g., "Training Dashboard")
- The template will become active with pre-configured columns

#### 2. Customize Columns (Optional)
- Click **"Add Column"** to create a new column
- Configure:
  - **Name**: Display name
  - **Type**: Text, Dropdown, Date, etc.
  - **Options**: For dropdown/status/priority types
  - **Required**: Make field mandatory
  - **Display Width**: Column width in pixels
- Drag and drop to reorder columns
- Use eye icon to show/hide columns
- Click edit icon to modify existing columns

#### 3. Add Data

**Manual Entry:**
- Go to **Dashboard** page
- Click **"Add Entry"**
- Fill in the form
- Click **"Create"**

**Import from Excel/CSV:**
- Go to **Import Data** page
- Select **Excel/CSV Upload** tab
- Upload your file
- Map source columns to dashboard columns
- Click **"Import Data"**

**Import from Google Sheets:**
- Make your sheet publicly accessible (Anyone with link can view)
- Go to **Import Data** page
- Select **Google Sheets** tab
- Paste the sheet URL
- Click **"Fetch Data"**
- Map columns and import

**Using Forms:**
- Go to **Form Builder** page
- Click **"Create Form"**
- Select fields to include
- Customize thank you message
- Click **"Create Form"**
- Copy the public link and share it
- View submissions and import to dashboard

### Managing Data

#### Viewing Data
- **Dashboard** shows all entries in a table
- Use search bar for global search
- Click column headers to sort (if sortable)
- Use pagination controls for large datasets

#### Editing Entries
- Click the **edit icon** (pencil) on any row
- Modify values
- Click **"Update"**

#### Deleting Entries
- Click the **delete icon** (trash) on any row
- Confirm deletion
- For multiple entries: Select checkboxes and click **"Delete"**

#### Exporting Data
- Click **"Export CSV"** button
- File downloads with current filters applied
- Open in Excel, Google Sheets, or any spreadsheet app

### Working with Templates

#### Create a Custom Template
1. Go to **Column Manager**
2. Add all desired columns
3. Configure each column's properties
4. Export configuration (optional backup)

#### Switch Templates
1. Go to **Column Manager**
2. Select different template from dropdown
3. All columns and settings will change

#### Export Template Configuration
- Click **"Export Config"** in Column Manager
- JSON file downloads with all column definitions
- Share or backup this file

## 🏗️ Architecture

### Technology Stack

**Frontend:**
- React 18
- Vite
- React Router
- Tailwind CSS
- @dnd-kit (drag-and-drop)
- Axios
- date-fns

**Backend:**
- Node.js
- Express
- better-sqlite3 (SQLite)
- Multer (file uploads)
- xlsx (Excel parsing)

**Database:**
- SQLite (file-based, no server needed)
- Tables: `templates`, `column_configurations`, `data_entries`, `form_configurations`, `form_submissions`, `import_history`

### Project Structure

```
project-root/
├── backend/
│   ├── controllers/      # Request handlers
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Express middleware
│   └── server.js        # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── utils/       # Utilities and API client
│   │   └── App.jsx      # Main app component
│   └── index.html
├── database/
│   ├── init.sql         # Database schema
│   └── dashboard.db     # SQLite database file (created on init)
└── README.md
```

## 🔌 API Documentation

### Templates

- `GET /api/templates` - Get all templates
- `GET /api/templates/active` - Get active template
- `GET /api/templates/:id` - Get template by ID
- `GET /api/templates/:id/with-columns` - Get template with columns
- `POST /api/templates` - Create template
- `PUT /api/templates/:id` - Update template
- `PUT /api/templates/:id/activate` - Set as active template
- `DELETE /api/templates/:id` - Delete template

### Columns

- `GET /api/columns?templateId=1` - Get all columns
- `GET /api/columns/:id` - Get column by ID
- `POST /api/columns` - Create column
- `PUT /api/columns/:id` - Update column
- `DELETE /api/columns/:id` - Delete column
- `PUT /api/columns/reorder` - Reorder columns

### Data

- `GET /api/data?page=1&limit=50&search=query` - Get all entries
- `GET /api/data/:id` - Get entry by ID
- `GET /api/data/search?q=query` - Search entries
- `GET /api/data/stats` - Get statistics
- `POST /api/data` - Create entry
- `PUT /api/data/:id` - Update entry
- `DELETE /api/data/:id` - Delete entry
- `POST /api/data/bulk-delete` - Delete multiple entries
- `POST /api/data/bulk-update` - Update multiple entries
- `POST /api/data/bulk-create` - Create multiple entries

### Forms

- `GET /api/forms` - Get all forms
- `GET /api/forms/:id` - Get form by ID
- `GET /api/forms/public/:formId` - Get public form (no auth)
- `POST /api/forms` - Create form
- `PUT /api/forms/:id` - Update form
- `DELETE /api/forms/:id` - Delete form
- `POST /api/forms/public/:formId/submit` - Submit form (no auth)
- `GET /api/forms/:id/submissions` - Get submissions
- `POST /api/forms/:id/import-submissions` - Import submissions to dashboard

### Import

- `POST /api/import/excel` - Upload Excel/CSV file
- `POST /api/import/process` - Process import with mapping
- `POST /api/import/google-sheets` - Import from Google Sheets
- `GET /api/import/history` - Get import history

### Export

- `GET /api/export/csv?templateId=1&search=query` - Export to CSV
- `POST /api/export/template` - Export template as CSV
- `GET /api/export/config?templateId=1` - Export column config as JSON

## 🎨 Customization

### Adding New Column Types

1. Update `COLUMN_TYPES` in `backend/models/columnModel.js`
2. Add rendering logic in `frontend/src/pages/Dashboard.jsx` (`renderCellValue` function)
3. Add form field in `renderFormField` function
4. Update validation in `frontend/src/utils/helpers.js`

### Styling

- Edit `frontend/src/index.css` for global styles
- Modify `frontend/tailwind.config.js` for Tailwind customization
- Update component styles in respective component files

### Adding Authentication

1. Install passport.js or similar auth library
2. Create user model and authentication routes
3. Add middleware to protect API routes
4. Add login/register UI components
5. Store user session/token

## 🚢 Deployment

### Option 1: Traditional Server (VPS, EC2, etc.)

1. **Install Node.js on server**
2. **Clone repository**
3. **Install dependencies**
4. **Build frontend:**
   ```bash
   cd frontend
   npm run build
   ```
5. **Serve frontend from backend:**
   - Install `express.static`
   - Serve `frontend/dist` folder
6. **Use PM2 for process management:**
   ```bash
   npm install -g pm2
   pm2 start backend/server.js
   pm2 save
   ```
7. **Setup Nginx as reverse proxy**

### Option 2: Docker

Create `Dockerfile`:
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN cd frontend && npm install && npm run build
EXPOSE 5000
CMD ["node", "backend/server.js"]
```

Build and run:
```bash
docker build -t action-dashboard .
docker run -p 5000:5000 -v $(pwd)/database:/app/database action-dashboard
```

### Option 3: Free Hosting (Render, Railway, etc.)

**Render.com:**
1. Create new Web Service
2. Connect GitHub repository
3. Build command: `cd frontend && npm install && npm run build`
4. Start command: `cd backend && npm install && node server.js`
5. Auto-deploy on push

**Railway.app:**
1. Create new project from GitHub
2. Configure build and start commands
3. Deploy

### Environment Variables

Create `.env` file in backend directory:
```
PORT=5000
NODE_ENV=production
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Create a custom template
- [ ] Add columns of all types
- [ ] Reorder columns
- [ ] Toggle column visibility
- [ ] Add data manually
- [ ] Edit data
- [ ] Delete data
- [ ] Import from Excel/CSV
- [ ] Import from Google Sheets
- [ ] Create a public form
- [ ] Submit form
- [ ] Import form submissions
- [ ] Export to CSV
- [ ] Search data
- [ ] Bulk delete

## 🐛 Troubleshooting

### Database Issues
- Delete `database/dashboard.db` and run `npm run init-db` again
- Check file permissions

### Import Issues
- Ensure Google Sheet is public
- Check file format (Excel 2007+ or CSV)
- Verify column mapping

### Port Conflicts
- Change PORT in `.env`
- Check if ports 3000 or 5000 are in use

### Build Errors
- Clear node_modules and reinstall
- Update Node.js to latest LTS version

## 📄 License

MIT License - feel free to use for personal or commercial projects.

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📧 Support

For issues or questions:
- Create an issue on GitHub
- Check existing issues for solutions

## 🗺️ Roadmap

**Planned Features:**
- [ ] User authentication and multi-user support
- [ ] Role-based permissions
- [ ] Advanced filtering UI
- [ ] Charts and visualizations
- [ ] Mobile app (React Native)
- [ ] Real-time collaboration
- [ ] Automated workflows
- [ ] API webhooks
- [ ] Advanced validation rules
- [ ] Conditional field visibility
- [ ] File attachments
- [ ] Comments and notes

## 🙏 Acknowledgments

Built with:
- React ecosystem
- Express.js
- SQLite
- Tailwind CSS
- dnd-kit

---

**Made with ❤️ for flexible data management**
