import db from './database.js';

export const ImportModel = {
    // Record import history
    create(importData) {
        const stmt = db.prepare(`
            INSERT INTO import_history (
                source_type, source_name, column_mapping,
                rows_imported, rows_failed, error_log
            ) VALUES (?, ?, ?, ?, ?, ?)
        `);

        const result = stmt.run(
            importData.sourceType,
            importData.sourceName,
            importData.columnMapping ? JSON.stringify(importData.columnMapping) : null,
            importData.rowsImported || 0,
            importData.rowsFailed || 0,
            importData.errorLog ? JSON.stringify(importData.errorLog) : null
        );

        return result.lastInsertRowid;
    },

    // Get all import history
    getAll(limit = 50) {
        const imports = db.prepare(`
            SELECT * FROM import_history
            ORDER BY created_at DESC
            LIMIT ?
        `).all(limit);

        return imports.map(imp => ({
            ...imp,
            columnMapping: imp.column_mapping ? JSON.parse(imp.column_mapping) : null,
            errorLog: imp.error_log ? JSON.parse(imp.error_log) : null
        }));
    },

    // Get import by ID
    getById(id) {
        const imp = db.prepare('SELECT * FROM import_history WHERE id = ?').get(id);
        if (!imp) return null;

        return {
            ...imp,
            columnMapping: imp.column_mapping ? JSON.parse(imp.column_mapping) : null,
            errorLog: imp.error_log ? JSON.parse(imp.error_log) : null
        };
    },

    // Get statistics
    getStats() {
        const stats = db.prepare(`
            SELECT
                source_type,
                COUNT(*) as count,
                SUM(rows_imported) as total_rows_imported,
                SUM(rows_failed) as total_rows_failed
            FROM import_history
            GROUP BY source_type
        `).all();

        return stats;
    }
};
