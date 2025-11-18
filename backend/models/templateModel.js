import db from './database.js';
import { ColumnModel } from './columnModel.js';

export const TemplateModel = {
    // Get all templates
    getAll() {
        const templates = db.prepare('SELECT * FROM templates ORDER BY created_at DESC').all();
        return templates.map(t => ({
            ...t,
            config: JSON.parse(t.config),
            isDefault: Boolean(t.is_default),
            isActive: Boolean(t.is_active)
        }));
    },

    // Get single template by ID
    getById(id) {
        const template = db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
        if (!template) return null;

        return {
            ...template,
            config: JSON.parse(template.config),
            isDefault: Boolean(template.is_default),
            isActive: Boolean(template.is_active)
        };
    },

    // Get active template
    getActive() {
        const template = db.prepare('SELECT * FROM templates WHERE is_active = 1 LIMIT 1').get();
        if (!template) return null;

        return {
            ...template,
            config: JSON.parse(template.config),
            isDefault: Boolean(template.is_default),
            isActive: Boolean(template.is_active)
        };
    },

    // Create new template
    create(templateData) {
        // If this template should be active, deactivate others first
        if (templateData.isActive) {
            db.prepare('UPDATE templates SET is_active = 0').run();
        }

        const stmt = db.prepare(`
            INSERT INTO templates (name, description, is_default, is_active, config)
            VALUES (?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            templateData.name,
            templateData.description || null,
            templateData.isDefault ? 1 : 0,
            templateData.isActive ? 1 : 0,
            JSON.stringify(templateData.config)
        );

        const templateId = result.lastInsertRowid;

        // Create columns from config
        if (templateData.config.columns && Array.isArray(templateData.config.columns)) {
            for (const col of templateData.config.columns) {
                ColumnModel.create({
                    ...col,
                    columnId: col.id,
                    templateId: templateId
                });
            }
        }

        return this.getById(templateId);
    },

    // Update template
    update(id, templateData) {
        // If this template should be active, deactivate others first
        if (templateData.isActive) {
            db.prepare('UPDATE templates SET is_active = 0 WHERE id != ?').run(id);
        }

        const stmt = db.prepare(`
            UPDATE templates
            SET name = ?, description = ?, is_default = ?, is_active = ?,
                config = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);

        stmt.run(
            templateData.name,
            templateData.description || null,
            templateData.isDefault ? 1 : 0,
            templateData.isActive ? 1 : 0,
            JSON.stringify(templateData.config),
            id
        );

        // Update columns if provided
        if (templateData.config.columns && Array.isArray(templateData.config.columns)) {
            // Delete existing columns for this template
            ColumnModel.deleteByTemplate(id);

            // Create new columns
            for (const col of templateData.config.columns) {
                ColumnModel.create({
                    ...col,
                    columnId: col.id,
                    templateId: id
                });
            }
        }

        return this.getById(id);
    },

    // Set active template
    setActive(id) {
        const updateOthers = db.prepare('UPDATE templates SET is_active = 0');
        const updateThis = db.prepare('UPDATE templates SET is_active = 1 WHERE id = ?');

        const transaction = db.transaction(() => {
            updateOthers.run();
            updateThis.run(id);
        });

        transaction();
        return this.getById(id);
    },

    // Delete template
    delete(id) {
        const stmt = db.prepare('DELETE FROM templates WHERE id = ?');
        const result = stmt.run(id);
        return result.changes > 0;
    },

    // Get template with columns
    getWithColumns(id) {
        const template = this.getById(id);
        if (!template) return null;

        const columns = ColumnModel.getAll(id);
        return {
            ...template,
            columns
        };
    }
};
