import express from 'express';
import multer from 'multer';
import { columnController } from '../controllers/columnController.js';
import { templateController } from '../controllers/templateController.js';
import { dataController } from '../controllers/dataController.js';
import { formController } from '../controllers/formController.js';
import { importController } from '../controllers/importController.js';
import { exportController } from '../controllers/exportController.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});

// ==================== Column Routes ====================
router.get('/columns', columnController.getAll);
router.get('/columns/:id', columnController.getById);
router.post('/columns', columnController.create);
router.put('/columns/:id', columnController.update);
router.delete('/columns/:id', columnController.delete);
router.put('/columns/reorder', columnController.reorder);

// ==================== Template Routes ====================
router.get('/templates', templateController.getAll);
router.get('/templates/active', templateController.getActive);
router.get('/templates/:id', templateController.getById);
router.get('/templates/:id/with-columns', templateController.getWithColumns);
router.post('/templates', templateController.create);
router.put('/templates/:id', templateController.update);
router.put('/templates/:id/activate', templateController.activate);
router.delete('/templates/:id', templateController.delete);

// ==================== Data Routes ====================
router.get('/data', dataController.getAll);
router.get('/data/search', dataController.search);
router.get('/data/stats', dataController.getStats);
router.get('/data/:id', dataController.getById);
router.post('/data', dataController.create);
router.put('/data/:id', dataController.update);
router.delete('/data/:id', dataController.delete);
router.post('/data/bulk-delete', dataController.bulkDelete);
router.post('/data/bulk-update', dataController.bulkUpdate);
router.post('/data/bulk-create', dataController.bulkCreate);

// ==================== Form Routes ====================
router.get('/forms', formController.getAll);
router.get('/forms/:id', formController.getById);
router.get('/forms/:id/submissions', formController.getSubmissions);
router.get('/forms/:id/stats', formController.getStats);
router.post('/forms', formController.create);
router.put('/forms/:id', formController.update);
router.delete('/forms/:id', formController.delete);
router.post('/forms/:id/import-submissions', formController.importSubmissions);

// Public form routes (no auth)
router.get('/forms/public/:formId', formController.getPublicForm);
router.post('/forms/public/:formId/submit', formController.submitForm);

// ==================== Import Routes ====================
router.post('/import/excel', upload.single('file'), importController.uploadExcel);
router.post('/import/process', importController.processImport);
router.post('/import/google-sheets', importController.importGoogleSheets);
router.get('/import/history', importController.getHistory);
router.get('/import/stats', importController.getStats);

// ==================== Export Routes ====================
router.get('/export/csv', exportController.exportCSV);
router.post('/export/template', exportController.exportTemplate);
router.get('/export/config', exportController.exportConfig);

// Health check
router.get('/health', (req, res) => {
    res.json({ success: true, message: 'API is running' });
});

export default router;
