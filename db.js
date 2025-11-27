// server/db.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// DB file will be created as suono.db in /server
const dbPath = path.join(__dirname, 'suono.db');
const db = new sqlite3.Database(dbPath);

// Create users table if it doesn't exist
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
                                             id INTEGER PRIMARY KEY AUTOINCREMENT,
                                             name TEXT NOT NULL,
                                             email TEXT NOT NULL UNIQUE,
                                             business_name TEXT NOT NULL,
                                             password_hash TEXT NOT NULL,
                                             created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
});

module.exports = db;
