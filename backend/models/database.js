import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '../../database/dashboard.db');
const schemaPath = join(__dirname, '../../database/init.sql');

// Create database directory if it doesn't exist
const dbDir = dirname(dbPath);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize SQLite database
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Initialize database schema
export function initDatabase() {
    try {
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Execute schema (split by semicolon and execute each statement)
        const statements = schema
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            db.prepare(statement).run();
        }

        console.log('✓ Database initialized successfully');
        return true;
    } catch (error) {
        console.error('✗ Database initialization failed:', error);
        throw error;
    }
}

// Helper function to run migrations
export function runMigrations() {
    // Placeholder for future migrations
    console.log('✓ Migrations up to date');
}

export default db;
