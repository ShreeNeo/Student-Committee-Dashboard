-- Action Dashboard Database Schema
-- SQLite database with flexible JSON-based data storage

-- Column Configurations Table
-- Stores all column definitions for the dashboard
CREATE TABLE IF NOT EXISTS column_configurations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    column_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('text', 'textarea', 'dropdown', 'date', 'number', 'tags', 'priority', 'status')),
    options TEXT, -- JSON array for dropdown/tags options
    colors TEXT, -- JSON object for color mappings (priority/status)
    required INTEGER DEFAULT 0 CHECK(required IN (0, 1)),
    default_value TEXT,
    validation_rules TEXT, -- JSON object for validation rules
    display_width INTEGER DEFAULT 150,
    sortable INTEGER DEFAULT 1 CHECK(sortable IN (0, 1)),
    filterable INTEGER DEFAULT 1 CHECK(filterable IN (0, 1)),
    position INTEGER NOT NULL DEFAULT 0,
    visible INTEGER DEFAULT 1 CHECK(visible IN (0, 1)),
    template_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_column_position ON column_configurations(position);
CREATE INDEX IF NOT EXISTS idx_column_template ON column_configurations(template_id);

-- Templates Table
-- Stores reusable column configuration templates
CREATE TABLE IF NOT EXISTS templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    is_default INTEGER DEFAULT 0 CHECK(is_default IN (0, 1)),
    is_active INTEGER DEFAULT 0 CHECK(is_active IN (0, 1)),
    config TEXT NOT NULL, -- Full JSON configuration
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_template_active ON templates(is_active);

-- Data Entries Table
-- Stores actual dashboard data with flexible JSON field
CREATE TABLE IF NOT EXISTS data_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT NOT NULL, -- JSON object containing all column values
    template_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_entry_template ON data_entries(template_id);
CREATE INDEX IF NOT EXISTS idx_entry_created ON data_entries(created_at DESC);

-- Form Configurations Table
-- Stores public form settings for data collection
CREATE TABLE IF NOT EXISTS form_configurations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    form_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    template_id INTEGER,
    column_config TEXT NOT NULL, -- JSON array of columns to include in form
    settings TEXT, -- JSON object for form appearance settings
    thank_you_message TEXT,
    is_active INTEGER DEFAULT 1 CHECK(is_active IN (0, 1)),
    submissions_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_form_active ON form_configurations(is_active);
CREATE INDEX IF NOT EXISTS idx_form_id ON form_configurations(form_id);

-- Form Submissions Table
-- Stores data submitted through public forms
CREATE TABLE IF NOT EXISTS form_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    form_id TEXT NOT NULL,
    data TEXT NOT NULL, -- JSON object containing submission data
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    imported INTEGER DEFAULT 0 CHECK(imported IN (0, 1)),
    FOREIGN KEY (form_id) REFERENCES form_configurations(form_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_submission_form ON form_submissions(form_id);
CREATE INDEX IF NOT EXISTS idx_submission_imported ON form_submissions(imported);

-- Import History Table
-- Tracks data imports from Excel/CSV/Google Sheets
CREATE TABLE IF NOT EXISTS import_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_type TEXT NOT NULL CHECK(source_type IN ('excel', 'csv', 'google_sheets', 'form')),
    source_name TEXT NOT NULL,
    column_mapping TEXT, -- JSON object of mapping configuration
    rows_imported INTEGER DEFAULT 0,
    rows_failed INTEGER DEFAULT 0,
    error_log TEXT, -- JSON array of errors
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_import_date ON import_history(created_at DESC);

-- Filter Presets Table
-- Stores saved filter configurations
CREATE TABLE IF NOT EXISTS filter_presets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    filter_config TEXT NOT NULL, -- JSON object of filter configuration
    template_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_filter_template ON filter_presets(template_id);

-- Settings Table
-- Stores application-level settings
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT OR IGNORE INTO settings (key, value, description) VALUES
    ('page_size', '50', 'Default number of rows per page'),
    ('auto_save', 'true', 'Auto-save changes'),
    ('theme', 'light', 'Application theme'),
    ('export_format', 'csv', 'Default export format');
