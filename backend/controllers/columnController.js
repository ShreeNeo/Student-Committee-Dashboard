import { ColumnModel } from '../models/columnModel.js';

export const columnController = {
    // GET /api/columns
    getAll: (req, res) => {
        try {
            const { templateId } = req.query;
            const columns = ColumnModel.getAll(templateId ? parseInt(templateId) : null);
            res.json({ success: true, data: columns });
        } catch (error) {
            console.error('Error fetching columns:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/columns/:id
    getById: (req, res) => {
        try {
            const column = ColumnModel.getById(parseInt(req.params.id));
            if (!column) {
                return res.status(404).json({ success: false, error: 'Column not found' });
            }
            res.json({ success: true, data: column });
        } catch (error) {
            console.error('Error fetching column:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/columns
    create: (req, res) => {
        try {
            const column = ColumnModel.create(req.body);
            res.status(201).json({ success: true, data: column });
        } catch (error) {
            console.error('Error creating column:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // PUT /api/columns/:id
    update: (req, res) => {
        try {
            const column = ColumnModel.update(parseInt(req.params.id), req.body);
            if (!column) {
                return res.status(404).json({ success: false, error: 'Column not found' });
            }
            res.json({ success: true, data: column });
        } catch (error) {
            console.error('Error updating column:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // DELETE /api/columns/:id
    delete: (req, res) => {
        try {
            const success = ColumnModel.delete(parseInt(req.params.id));
            if (!success) {
                return res.status(404).json({ success: false, error: 'Column not found' });
            }
            res.json({ success: true, message: 'Column deleted successfully' });
        } catch (error) {
            console.error('Error deleting column:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // PUT /api/columns/reorder
    reorder: (req, res) => {
        try {
            const { positions } = req.body;
            ColumnModel.updatePositions(positions);
            res.json({ success: true, message: 'Columns reordered successfully' });
        } catch (error) {
            console.error('Error reordering columns:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
