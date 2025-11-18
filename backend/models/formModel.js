import db from './database.js';
import crypto from 'crypto';

export const FormModel = {
    // Get all forms
    getAll() {
        const forms = db.prepare('SELECT * FROM form_configurations ORDER BY created_at DESC').all();
        return forms.map(form => ({
            ...form,
            columnConfig: JSON.parse(form.column_config),
            settings: form.settings ? JSON.parse(form.settings) : {},
            isActive: Boolean(form.is_active)
        }));
    },

    // Get single form by ID
    getById(id) {
        const form = db.prepare('SELECT * FROM form_configurations WHERE id = ?').get(id);
        if (!form) return null;

        return {
            ...form,
            columnConfig: JSON.parse(form.column_config),
            settings: form.settings ? JSON.parse(form.settings) : {},
            isActive: Boolean(form.is_active)
        };
    },

    // Get form by form_id (public ID)
    getByFormId(formId) {
        const form = db.prepare('SELECT * FROM form_configurations WHERE form_id = ?').get(formId);
        if (!form) return null;

        return {
            ...form,
            columnConfig: JSON.parse(form.column_config),
            settings: form.settings ? JSON.parse(form.settings) : {},
            isActive: Boolean(form.is_active)
        };
    },

    // Create new form
    create(formData) {
        const formId = formData.formId || crypto.randomBytes(8).toString('hex');

        const stmt = db.prepare(`
            INSERT INTO form_configurations (
                form_id, name, description, template_id, column_config,
                settings, thank_you_message, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            formId,
            formData.name,
            formData.description || null,
            formData.templateId || null,
            JSON.stringify(formData.columnConfig),
            formData.settings ? JSON.stringify(formData.settings) : null,
            formData.thankYouMessage || 'Thank you for your submission!',
            formData.isActive !== false ? 1 : 0
        );

        return this.getById(result.lastInsertRowid);
    },

    // Update form
    update(id, formData) {
        const stmt = db.prepare(`
            UPDATE form_configurations
            SET name = ?, description = ?, column_config = ?,
                settings = ?, thank_you_message = ?, is_active = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);

        stmt.run(
            formData.name,
            formData.description || null,
            JSON.stringify(formData.columnConfig),
            formData.settings ? JSON.stringify(formData.settings) : null,
            formData.thankYouMessage || 'Thank you for your submission!',
            formData.isActive !== false ? 1 : 0,
            id
        );

        return this.getById(id);
    },

    // Delete form
    delete(id) {
        const stmt = db.prepare('DELETE FROM form_configurations WHERE id = ?');
        const result = stmt.run(id);
        return result.changes > 0;
    },

    // Submit form data
    submitForm(formId, data, metadata = {}) {
        const form = this.getByFormId(formId);
        if (!form || !form.isActive) {
            throw new Error('Form not found or inactive');
        }

        const stmt = db.prepare(`
            INSERT INTO form_submissions (form_id, data, ip_address, user_agent)
            VALUES (?, ?, ?, ?)
        `);

        const result = stmt.run(
            formId,
            JSON.stringify(data),
            metadata.ipAddress || null,
            metadata.userAgent || null
        );

        // Increment submission count
        db.prepare(`
            UPDATE form_configurations
            SET submissions_count = submissions_count + 1
            WHERE form_id = ?
        `).run(formId);

        return result.lastInsertRowid;
    },

    // Get form submissions
    getSubmissions(formId, options = {}) {
        const { imported = null, limit = 100, offset = 0 } = options;

        let query = 'SELECT * FROM form_submissions WHERE form_id = ?';
        const params = [formId];

        if (imported !== null) {
            query += ' AND imported = ?';
            params.push(imported ? 1 : 0);
        }

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const submissions = db.prepare(query).all(...params);
        return submissions.map(sub => ({
            ...sub,
            data: JSON.parse(sub.data),
            imported: Boolean(sub.imported)
        }));
    },

    // Mark submissions as imported
    markImported(submissionIds) {
        const placeholders = submissionIds.map(() => '?').join(',');
        const stmt = db.prepare(`
            UPDATE form_submissions
            SET imported = 1
            WHERE id IN (${placeholders})
        `);
        const result = stmt.run(...submissionIds);
        return result.changes;
    },

    // Get form statistics
    getFormStats(formId) {
        const form = this.getByFormId(formId);
        if (!form) return null;

        const stats = db.prepare(`
            SELECT
                COUNT(*) as total_submissions,
                COUNT(CASE WHEN imported = 1 THEN 1 END) as imported_count,
                COUNT(CASE WHEN imported = 0 THEN 1 END) as pending_count
            FROM form_submissions
            WHERE form_id = ?
        `).get(formId);

        return {
            ...stats,
            form_name: form.name
        };
    }
};
