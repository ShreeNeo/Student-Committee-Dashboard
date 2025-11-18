import db from './database.js';

export const ColumnModel = {
    // Get all columns for active template
    getAll(templateId = null) {
        const query = templateId
            ? db.prepare('SELECT * FROM column_configurations WHERE template_id = ? ORDER BY position')
            : db.prepare('SELECT * FROM column_configurations ORDER BY position');

        const columns = templateId ? query.all(templateId) : query.all();

        return columns.map(col => ({
            ...col,
            options: col.options ? JSON.parse(col.options) : null,
            colors: col.colors ? JSON.parse(col.colors) : null,
            validationRules: col.validation_rules ? JSON.parse(col.validation_rules) : null,
            required: Boolean(col.required),
            sortable: Boolean(col.sortable),
            filterable: Boolean(col.filterable),
            visible: Boolean(col.visible)
        }));
    },

    // Get single column by ID
    getById(id) {
        const column = db.prepare('SELECT * FROM column_configurations WHERE id = ?').get(id);
        if (!column) return null;

        return {
            ...column,
            options: column.options ? JSON.parse(column.options) : null,
            colors: column.colors ? JSON.parse(column.colors) : null,
            validationRules: column.validation_rules ? JSON.parse(column.validation_rules) : null,
            required: Boolean(column.required),
            sortable: Boolean(column.sortable),
            filterable: Boolean(column.filterable),
            visible: Boolean(column.visible)
        };
    },

    // Create new column
    create(columnData) {
        const stmt = db.prepare(`
            INSERT INTO column_configurations (
                column_id, name, type, options, colors, required, default_value,
                validation_rules, display_width, sortable, filterable, position,
                visible, template_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            columnData.columnId || `col_${Date.now()}`,
            columnData.name,
            columnData.type,
            columnData.options ? JSON.stringify(columnData.options) : null,
            columnData.colors ? JSON.stringify(columnData.colors) : null,
            columnData.required ? 1 : 0,
            columnData.defaultValue || null,
            columnData.validationRules ? JSON.stringify(columnData.validationRules) : null,
            columnData.displayWidth || 150,
            columnData.sortable !== false ? 1 : 0,
            columnData.filterable !== false ? 1 : 0,
            columnData.position || 0,
            columnData.visible !== false ? 1 : 0,
            columnData.templateId || null
        );

        return this.getById(result.lastInsertRowid);
    },

    // Update existing column
    update(id, columnData) {
        const stmt = db.prepare(`
            UPDATE column_configurations
            SET name = ?, type = ?, options = ?, colors = ?, required = ?,
                default_value = ?, validation_rules = ?, display_width = ?,
                sortable = ?, filterable = ?, position = ?, visible = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);

        stmt.run(
            columnData.name,
            columnData.type,
            columnData.options ? JSON.stringify(columnData.options) : null,
            columnData.colors ? JSON.stringify(columnData.colors) : null,
            columnData.required ? 1 : 0,
            columnData.defaultValue || null,
            columnData.validationRules ? JSON.stringify(columnData.validationRules) : null,
            columnData.displayWidth || 150,
            columnData.sortable !== false ? 1 : 0,
            columnData.filterable !== false ? 1 : 0,
            columnData.position || 0,
            columnData.visible !== false ? 1 : 0,
            id
        );

        return this.getById(id);
    },

    // Delete column
    delete(id) {
        const stmt = db.prepare('DELETE FROM column_configurations WHERE id = ?');
        const result = stmt.run(id);
        return result.changes > 0;
    },

    // Update column positions (for reordering)
    updatePositions(positions) {
        const stmt = db.prepare('UPDATE column_configurations SET position = ? WHERE id = ?');
        const updateMany = db.transaction((items) => {
            for (const item of items) {
                stmt.run(item.position, item.id);
            }
        });
        updateMany(positions);
        return true;
    },

    // Delete all columns for a template
    deleteByTemplate(templateId) {
        const stmt = db.prepare('DELETE FROM column_configurations WHERE template_id = ?');
        const result = stmt.run(templateId);
        return result.changes;
    }
};
