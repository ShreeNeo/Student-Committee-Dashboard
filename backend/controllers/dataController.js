import { DataModel } from '../models/dataModel.js';

export const dataController = {
    // GET /api/data
    getAll: (req, res) => {
        try {
            const {
                page = 1,
                limit = 50,
                sortBy = 'created_at',
                sortOrder = 'DESC',
                search = '',
                templateId,
                ...filters
            } = req.query;

            const result = DataModel.getAll({
                page: parseInt(page),
                limit: parseInt(limit),
                sortBy,
                sortOrder,
                filters,
                search,
                templateId: templateId ? parseInt(templateId) : null
            });

            res.json({ success: true, ...result });
        } catch (error) {
            console.error('Error fetching data:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/data/:id
    getById: (req, res) => {
        try {
            const entry = DataModel.getById(parseInt(req.params.id));
            if (!entry) {
                return res.status(404).json({ success: false, error: 'Entry not found' });
            }
            res.json({ success: true, data: entry });
        } catch (error) {
            console.error('Error fetching entry:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/data
    create: (req, res) => {
        try {
            const { data, templateId } = req.body;
            const entry = DataModel.create(data, templateId);
            res.status(201).json({ success: true, data: entry });
        } catch (error) {
            console.error('Error creating entry:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // PUT /api/data/:id
    update: (req, res) => {
        try {
            const entry = DataModel.update(parseInt(req.params.id), req.body.data);
            if (!entry) {
                return res.status(404).json({ success: false, error: 'Entry not found' });
            }
            res.json({ success: true, data: entry });
        } catch (error) {
            console.error('Error updating entry:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // DELETE /api/data/:id
    delete: (req, res) => {
        try {
            const success = DataModel.delete(parseInt(req.params.id));
            if (!success) {
                return res.status(404).json({ success: false, error: 'Entry not found' });
            }
            res.json({ success: true, message: 'Entry deleted successfully' });
        } catch (error) {
            console.error('Error deleting entry:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/data/bulk-delete
    bulkDelete: (req, res) => {
        try {
            const { ids } = req.body;
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({ success: false, error: 'Invalid IDs array' });
            }
            const count = DataModel.bulkDelete(ids);
            res.json({ success: true, message: `${count} entries deleted successfully` });
        } catch (error) {
            console.error('Error bulk deleting entries:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/data/bulk-update
    bulkUpdate: (req, res) => {
        try {
            const { ids, updates } = req.body;
            if (!Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({ success: false, error: 'Invalid IDs array' });
            }
            const count = DataModel.bulkUpdate(ids, updates);
            res.json({ success: true, message: `${count} entries updated successfully` });
        } catch (error) {
            console.error('Error bulk updating entries:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/data/bulk-create
    bulkCreate: (req, res) => {
        try {
            const { entries, templateId } = req.body;
            if (!Array.isArray(entries) || entries.length === 0) {
                return res.status(400).json({ success: false, error: 'Invalid entries array' });
            }
            const ids = DataModel.bulkCreate(entries, templateId);
            res.json({ success: true, message: `${ids.length} entries created successfully`, data: ids });
        } catch (error) {
            console.error('Error bulk creating entries:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/data/search
    search: (req, res) => {
        try {
            const { q, templateId } = req.query;
            if (!q) {
                return res.status(400).json({ success: false, error: 'Search query required' });
            }
            const results = DataModel.search(q, templateId ? parseInt(templateId) : null);
            res.json({ success: true, data: results });
        } catch (error) {
            console.error('Error searching data:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/data/stats
    getStats: (req, res) => {
        try {
            const { templateId } = req.query;
            const stats = DataModel.getStats(templateId ? parseInt(templateId) : null);
            res.json({ success: true, data: stats });
        } catch (error) {
            console.error('Error fetching stats:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
