import { DataModel } from '../models/dataModel.js';
import { ColumnModel } from '../models/columnModel.js';

export const exportController = {
    // GET /api/export/csv
    exportCSV: (req, res) => {
        try {
            const { templateId, columns, filters, search } = req.query;

            // Get all data (without pagination)
            const result = DataModel.getAll({
                page: 1,
                limit: 100000, // Large number to get all data
                filters: filters ? JSON.parse(filters) : {},
                search: search || '',
                templateId: templateId ? parseInt(templateId) : null
            });

            const entries = result.data;

            if (entries.length === 0) {
                return res.status(404).json({ success: false, error: 'No data to export' });
            }

            // Get column configuration
            let columnConfig;
            if (templateId) {
                columnConfig = ColumnModel.getAll(parseInt(templateId));
            } else {
                // Use columns from first entry
                const firstEntry = entries[0].data;
                columnConfig = Object.keys(firstEntry).map(key => ({
                    column_id: key,
                    name: key.charAt(0).toUpperCase() + key.slice(1)
                }));
            }

            // Filter columns if specified
            let exportColumns = columnConfig;
            if (columns) {
                const selectedColumns = JSON.parse(columns);
                exportColumns = columnConfig.filter(col =>
                    selectedColumns.includes(col.column_id)
                );
            }

            // Generate CSV header
            const headers = exportColumns.map(col => col.name);
            const csvLines = [headers.join(',')];

            // Generate CSV rows
            for (const entry of entries) {
                const row = exportColumns.map(col => {
                    const value = entry.data[col.column_id];
                    if (value === null || value === undefined) return '';

                    // Handle arrays (tags)
                    if (Array.isArray(value)) {
                        return `"${value.join(', ')}"`;
                    }

                    // Escape quotes and wrap in quotes if contains comma
                    const stringValue = String(value);
                    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                        return `"${stringValue.replace(/"/g, '""')}"`;
                    }

                    return stringValue;
                });
                csvLines.push(row.join(','));
            }

            const csv = csvLines.join('\n');

            // Set headers for file download
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `dashboard-export-${timestamp}.csv`;

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send(csv);
        } catch (error) {
            console.error('Error exporting CSV:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/export/template
    exportTemplate: (req, res) => {
        try {
            const { templateId } = req.body;

            if (!templateId) {
                return res.status(400).json({ success: false, error: 'Template ID required' });
            }

            const columns = ColumnModel.getAll(parseInt(templateId));

            if (columns.length === 0) {
                return res.status(404).json({ success: false, error: 'No columns found' });
            }

            // Generate template CSV with headers only
            const headers = columns.map(col => col.name);
            const csv = headers.join(',');

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `template-${timestamp}.csv`;

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send(csv);
        } catch (error) {
            console.error('Error exporting template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/export/config
    exportConfig: (req, res) => {
        try {
            const { templateId } = req.query;

            if (!templateId) {
                return res.status(400).json({ success: false, error: 'Template ID required' });
            }

            const columns = ColumnModel.getAll(parseInt(templateId));

            if (columns.length === 0) {
                return res.status(404).json({ success: false, error: 'No columns found' });
            }

            // Convert to exportable format
            const config = {
                name: `Template ${templateId}`,
                columns: columns.map(col => ({
                    id: col.column_id,
                    name: col.name,
                    type: col.type,
                    options: col.options,
                    colors: col.colors,
                    required: col.required,
                    defaultValue: col.default_value,
                    displayWidth: col.display_width,
                    sortable: col.sortable,
                    filterable: col.filterable
                }))
            };

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `config-${timestamp}.json`;

            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.json(config);
        } catch (error) {
            console.error('Error exporting config:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
