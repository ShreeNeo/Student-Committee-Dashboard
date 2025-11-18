import db from './database.js';

export const DataModel = {
    // Get all data entries with pagination and filtering
    getAll(options = {}) {
        const {
            page = 1,
            limit = 50,
            sortBy = 'created_at',
            sortOrder = 'DESC',
            filters = {},
            search = '',
            templateId = null
        } = options;

        const offset = (page - 1) * limit;
        let query = 'SELECT * FROM data_entries WHERE 1=1';
        const params = [];

        // Filter by template
        if (templateId) {
            query += ' AND template_id = ?';
            params.push(templateId);
        }

        // Global search (searches within JSON data)
        if (search) {
            query += ' AND data LIKE ?';
            params.push(`%${search}%`);
        }

        // Apply filters (simple JSON contains check)
        for (const [key, value] of Object.entries(filters)) {
            if (value !== null && value !== undefined && value !== '') {
                query += ` AND data LIKE ?`;
                params.push(`%"${key}"%${value}%`);
            }
        }

        // Get total count
        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const { total } = db.prepare(countQuery).get(...params);

        // Add sorting and pagination
        query += ` ORDER BY ${sortBy} ${sortOrder} LIMIT ? OFFSET ?`;
        params.push(limit, offset);

        const entries = db.prepare(query).all(...params);

        return {
            data: entries.map(entry => ({
                ...entry,
                data: JSON.parse(entry.data)
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    },

    // Get single entry by ID
    getById(id) {
        const entry = db.prepare('SELECT * FROM data_entries WHERE id = ?').get(id);
        if (!entry) return null;

        return {
            ...entry,
            data: JSON.parse(entry.data)
        };
    },

    // Create new entry
    create(entryData, templateId = null) {
        const stmt = db.prepare(`
            INSERT INTO data_entries (data, template_id)
            VALUES (?, ?)
        `);

        const result = stmt.run(
            JSON.stringify(entryData),
            templateId
        );

        return this.getById(result.lastInsertRowid);
    },

    // Update entry
    update(id, entryData) {
        const stmt = db.prepare(`
            UPDATE data_entries
            SET data = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);

        stmt.run(JSON.stringify(entryData), id);
        return this.getById(id);
    },

    // Delete entry
    delete(id) {
        const stmt = db.prepare('DELETE FROM data_entries WHERE id = ?');
        const result = stmt.run(id);
        return result.changes > 0;
    },

    // Bulk delete
    bulkDelete(ids) {
        const placeholders = ids.map(() => '?').join(',');
        const stmt = db.prepare(`DELETE FROM data_entries WHERE id IN (${placeholders})`);
        const result = stmt.run(...ids);
        return result.changes;
    },

    // Bulk update (for specific field updates)
    bulkUpdate(ids, updates) {
        const updateMany = db.transaction((itemIds, fieldUpdates) => {
            for (const id of itemIds) {
                const entry = this.getById(id);
                if (entry) {
                    const updatedData = { ...entry.data, ...fieldUpdates };
                    this.update(id, updatedData);
                }
            }
        });

        updateMany(ids, updates);
        return ids.length;
    },

    // Bulk create (for imports)
    bulkCreate(entries, templateId = null) {
        const stmt = db.prepare(`
            INSERT INTO data_entries (data, template_id)
            VALUES (?, ?)
        `);

        const insertMany = db.transaction((items) => {
            const results = [];
            for (const entry of items) {
                const result = stmt.run(JSON.stringify(entry), templateId);
                results.push(result.lastInsertRowid);
            }
            return results;
        });

        const ids = insertMany(entries);
        return ids;
    },

    // Search entries
    search(searchTerm, templateId = null) {
        let query = 'SELECT * FROM data_entries WHERE data LIKE ?';
        const params = [`%${searchTerm}%`];

        if (templateId) {
            query += ' AND template_id = ?';
            params.push(templateId);
        }

        query += ' ORDER BY created_at DESC LIMIT 100';

        const entries = db.prepare(query).all(...params);
        return entries.map(entry => ({
            ...entry,
            data: JSON.parse(entry.data)
        }));
    },

    // Get statistics
    getStats(templateId = null) {
        let query = 'SELECT COUNT(*) as total FROM data_entries';
        const params = [];

        if (templateId) {
            query += ' WHERE template_id = ?';
            params.push(templateId);
        }

        const { total } = db.prepare(query).get(...params);

        // Get counts by status (if exists in data)
        const entriesQuery = templateId
            ? 'SELECT data FROM data_entries WHERE template_id = ?'
            : 'SELECT data FROM data_entries';

        const entries = db.prepare(entriesQuery).all(...(templateId ? [templateId] : []));

        const statusCounts = {};
        const priorityCounts = {};

        for (const entry of entries) {
            const data = JSON.parse(entry.data);
            if (data.status) {
                statusCounts[data.status] = (statusCounts[data.status] || 0) + 1;
            }
            if (data.priority) {
                priorityCounts[data.priority] = (priorityCounts[data.priority] || 0) + 1;
            }
        }

        return {
            total,
            statusCounts,
            priorityCounts
        };
    }
};
