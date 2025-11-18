import { FormModel } from '../models/formModel.js';
import { DataModel } from '../models/dataModel.js';

export const formController = {
    // GET /api/forms
    getAll: (req, res) => {
        try {
            const forms = FormModel.getAll();
            res.json({ success: true, data: forms });
        } catch (error) {
            console.error('Error fetching forms:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/forms/:id
    getById: (req, res) => {
        try {
            const form = FormModel.getById(parseInt(req.params.id));
            if (!form) {
                return res.status(404).json({ success: false, error: 'Form not found' });
            }
            res.json({ success: true, data: form });
        } catch (error) {
            console.error('Error fetching form:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/forms/public/:formId
    getPublicForm: (req, res) => {
        try {
            const form = FormModel.getByFormId(req.params.formId);
            if (!form || !form.isActive) {
                return res.status(404).json({ success: false, error: 'Form not found or inactive' });
            }
            // Return only public information
            res.json({
                success: true,
                data: {
                    formId: form.form_id,
                    name: form.name,
                    description: form.description,
                    columnConfig: form.columnConfig,
                    settings: form.settings
                }
            });
        } catch (error) {
            console.error('Error fetching public form:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/forms
    create: (req, res) => {
        try {
            const form = FormModel.create(req.body);
            res.status(201).json({ success: true, data: form });
        } catch (error) {
            console.error('Error creating form:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // PUT /api/forms/:id
    update: (req, res) => {
        try {
            const form = FormModel.update(parseInt(req.params.id), req.body);
            if (!form) {
                return res.status(404).json({ success: false, error: 'Form not found' });
            }
            res.json({ success: true, data: form });
        } catch (error) {
            console.error('Error updating form:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // DELETE /api/forms/:id
    delete: (req, res) => {
        try {
            const success = FormModel.delete(parseInt(req.params.id));
            if (!success) {
                return res.status(404).json({ success: false, error: 'Form not found' });
            }
            res.json({ success: true, message: 'Form deleted successfully' });
        } catch (error) {
            console.error('Error deleting form:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/forms/public/:formId/submit
    submitForm: (req, res) => {
        try {
            const { formId } = req.params;
            const metadata = {
                ipAddress: req.ip || req.connection.remoteAddress,
                userAgent: req.get('user-agent')
            };

            const submissionId = FormModel.submitForm(formId, req.body, metadata);

            // Get thank you message
            const form = FormModel.getByFormId(formId);

            res.json({
                success: true,
                message: form.thankYouMessage || 'Thank you for your submission!',
                submissionId
            });
        } catch (error) {
            console.error('Error submitting form:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/forms/:id/submissions
    getSubmissions: (req, res) => {
        try {
            const form = FormModel.getById(parseInt(req.params.id));
            if (!form) {
                return res.status(404).json({ success: false, error: 'Form not found' });
            }

            const { imported, limit = 100, offset = 0 } = req.query;
            const submissions = FormModel.getSubmissions(form.form_id, {
                imported: imported !== undefined ? imported === 'true' : null,
                limit: parseInt(limit),
                offset: parseInt(offset)
            });

            res.json({ success: true, data: submissions });
        } catch (error) {
            console.error('Error fetching submissions:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // POST /api/forms/:id/import-submissions
    importSubmissions: (req, res) => {
        try {
            const form = FormModel.getById(parseInt(req.params.id));
            if (!form) {
                return res.status(404).json({ success: false, error: 'Form not found' });
            }

            const { submissionIds } = req.body;
            if (!Array.isArray(submissionIds) || submissionIds.length === 0) {
                return res.status(400).json({ success: false, error: 'Invalid submission IDs' });
            }

            // Get submissions
            const allSubmissions = FormModel.getSubmissions(form.form_id, { imported: false });
            const toImport = allSubmissions.filter(s => submissionIds.includes(s.id));

            if (toImport.length === 0) {
                return res.status(400).json({ success: false, error: 'No valid submissions to import' });
            }

            // Import to data entries
            const entries = toImport.map(s => s.data);
            const ids = DataModel.bulkCreate(entries, form.template_id);

            // Mark as imported
            FormModel.markImported(submissionIds);

            res.json({
                success: true,
                message: `${ids.length} submissions imported successfully`,
                importedIds: ids
            });
        } catch (error) {
            console.error('Error importing submissions:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    },

    // GET /api/forms/:id/stats
    getStats: (req, res) => {
        try {
            const form = FormModel.getById(parseInt(req.params.id));
            if (!form) {
                return res.status(404).json({ success: false, error: 'Form not found' });
            }

            const stats = FormModel.getFormStats(form.form_id);
            res.json({ success: true, data: stats });
        } catch (error) {
            console.error('Error fetching form stats:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
};
