const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Open the database (created if it doesn't exist)
const db = new sqlite3.Database(path.join(__dirname, 'hosting.db'), (err) => {
    if (err) {
        return console.error('Error opening database:', err.message);
    }
    console.log('Connected to the SQLite database: hosting.db');
});

function runSchema() {
    const schemaPath = path.join(__dirname, 'schema_sqlite.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // SQLite's .exec() can run multiple statements at once
    db.exec(schemaSql, (err) => {
        if (err) {
            console.error('Error executing schema:', err.message);
        } else {
            console.log('Database initialized successfully! (hosting.db created)');
        }
        db.close();
    });
}

runSchema();
