import { TemplateModel } from '../models/templateModel.js';

export const templateController = {
    // GET /api/templates
    getAll: (req, res) => {
        try {
            const templates = TemplateModel.getAll();
            res.json({ success: true, data: templates });
        } catch (error) {
            console.error('Error fetching templates:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/templates/:id
    getById: (req, res) => {
        try {
            const template = TemplateModel.getById(parseInt(req.params.id));
            if (!template) {
                return res.status(404).json({ success: false, error: 'Template not found' });
            }
            res.json({ success: true, data: template });
        } catch (error) {
            console.error('Error fetching template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/templates/:id/with-columns
    getWithColumns: (req, res) => {
        try {
            const template = TemplateModel.getWithColumns(parseInt(req.params.id));
            if (!template) {
                return res.status(404).json({ success: false, error: 'Template not found' });
            }
            res.json({ success: true, data: template });
        } catch (error) {
            console.error('Error fetching template with columns:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/templates/active
    getActive: (req, res) => {
        try {
            const template = TemplateModel.getActive();
            res.json({ success: true, data: template });
        } catch (error) {
            console.error('Error fetching active template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/templates
    create: (req, res) => {
        try {
            const template = TemplateModel.create(req.body);
            res.status(201).json({ success: true, data: template });
        } catch (error) {
            console.error('Error creating template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // PUT /api/templates/:id
    update: (req, res) => {
        try {
            const template = TemplateModel.update(parseInt(req.params.id), req.body);
            if (!template) {
                return res.status(404).json({ success: false, error: 'Template not found' });
            }
            res.json({ success: true, data: template });
        } catch (error) {
            console.error('Error updating template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // PUT /api/templates/:id/activate
    activate: (req, res) => {
        try {
            const template = TemplateModel.setActive(parseInt(req.params.id));
            if (!template) {
                return res.status(404).json({ success: false, error: 'Template not found' });
            }
            res.json({ success: true, data: template });
        } catch (error) {
            console.error('Error activating template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // DELETE /api/templates/:id
    delete: (req, res) => {
        try {
            const success = TemplateModel.delete(parseInt(req.params.id));
            if (!success) {
                return res.status(404).json({ success: false, error: 'Template not found' });
            }
            res.json({ success: true, message: 'Template deleted successfully' });
        } catch (error) {
            console.error('Error deleting template:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
