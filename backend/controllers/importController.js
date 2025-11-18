import xlsx from 'xlsx';
import { DataModel } from '../models/dataModel.js';
import { ImportModel } from '../models/importModel.js';

export const importController = {
    // POST /api/import/excel
    uploadExcel: async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ success: false, error: 'No file uploaded' });
            }

            const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = xlsx.utils.sheet_to_json(worksheet);

            if (jsonData.length === 0) {
                return res.status(400).json({ success: false, error: 'Empty file' });
            }

            // Extract column headers
            const headers = Object.keys(jsonData[0]);

            res.json({
                success: true,
                data: {
                    headers,
                    preview: jsonData.slice(0, 5),
                    totalRows: jsonData.length,
                    fileName: req.file.originalname
                }
            });
        } catch (error) {
            console.error('Error uploading Excel:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/import/process
    processImport: async (req, res) => {
        try {
            const { data, columnMapping, templateId } = req.body;

            if (!Array.isArray(data) || data.length === 0) {
                return res.status(400).json({ success: false, error: 'No data to import' });
            }

            if (!columnMapping || typeof columnMapping !== 'object') {
                return res.status(400).json({ success: false, error: 'Column mapping required' });
            }

            const errors = [];
            const mappedData = [];

            // Map and validate data
            for (let i = 0; i < data.length; i++) {
                const row = data[i];
                const mappedRow = {};

                try {
                    for (const [targetCol, sourceCol] of Object.entries(columnMapping)) {
                        if (sourceCol && row[sourceCol] !== undefined) {
                            mappedRow[targetCol] = row[sourceCol];
                        }
                    }
                    mappedData.push(mappedRow);
                } catch (error) {
                    errors.push({ row: i + 1, error: error.message });
                }
            }

            if (mappedData.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'No valid data to import',
                    errors
                });
            }

            // Bulk create entries
            const ids = DataModel.bulkCreate(mappedData, templateId || null);

            // Record import history
            ImportModel.create({
                sourceType: 'excel',
                sourceName: req.body.fileName || 'uploaded_file',
                columnMapping,
                rowsImported: ids.length,
                rowsFailed: errors.length,
                errorLog: errors
            });

            res.json({
                success: true,
                message: `Successfully imported ${ids.length} rows`,
                imported: ids.length,
                failed: errors.length,
                errors: errors.length > 0 ? errors : undefined
            });
        } catch (error) {
            console.error('Error processing import:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/import/google-sheets
    importGoogleSheets: async (req, res) => {
        try {
            const { url, columnMapping, templateId } = req.body;

            if (!url) {
                return res.status(400).json({ success: false, error: 'Google Sheets URL required' });
            }

            // Extract sheet ID from URL
            const sheetIdMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
            if (!sheetIdMatch) {
                return res.status(400).json({ success: false, error: 'Invalid Google Sheets URL' });
            }

            const sheetId = sheetIdMatch[1];
            const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;

            // Fetch CSV data
            const response = await fetch(csvUrl);
            if (!response.ok) {
                throw new Error('Failed to fetch Google Sheet. Make sure the sheet is publicly accessible.');
            }

            const csvText = await response.text();

            // Parse CSV
            const lines = csvText.split('\n').filter(line => line.trim());
            if (lines.length < 2) {
                return res.status(400).json({ success: false, error: 'Sheet is empty' });
            }

            const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
            const data = [];

            for (let i = 1; i < lines.length; i++) {
                const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index] || '';
                });
                data.push(row);
            }

            if (!columnMapping) {
                // Return preview for mapping
                return res.json({
                    success: true,
                    data: {
                        headers,
                        preview: data.slice(0, 5),
                        totalRows: data.length
                    }
                });
            }

            // Process import with mapping
            const errors = [];
            const mappedData = [];

            for (let i = 0; i < data.length; i++) {
                const row = data[i];
                const mappedRow = {};

                try {
                    for (const [targetCol, sourceCol] of Object.entries(columnMapping)) {
                        if (sourceCol && row[sourceCol] !== undefined) {
                            mappedRow[targetCol] = row[sourceCol];
                        }
                    }
                    mappedData.push(mappedRow);
                } catch (error) {
                    errors.push({ row: i + 1, error: error.message });
                }
            }

            const ids = DataModel.bulkCreate(mappedData, templateId || null);

            // Record import history
            ImportModel.create({
                sourceType: 'google_sheets',
                sourceName: url,
                columnMapping,
                rowsImported: ids.length,
                rowsFailed: errors.length,
                errorLog: errors
            });

            res.json({
                success: true,
                message: `Successfully imported ${ids.length} rows from Google Sheets`,
                imported: ids.length,
                failed: errors.length,
                errors: errors.length > 0 ? errors : undefined
            });
        } catch (error) {
            console.error('Error importing Google Sheets:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/import/history
    getHistory: (req, res) => {
        try {
            const { limit = 50 } = req.query;
            const history = ImportModel.getAll(parseInt(limit));
            res.json({ success: true, data: history });
        } catch (error) {
            console.error('Error fetching import history:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/import/stats
    getStats: (req, res) => {
        try {
            const stats = ImportModel.getStats();
            res.json({ success: true, data: stats });
        } catch (error) {
            console.error('Error fetching import stats:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
