const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runSchema() {
    // Default connection parameters - User should update .env file
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'your_password',
        database: process.env.DB_NAME || 'hosting_db',
    });

    try {
        console.log('Connecting to PostgreSQL...');
        await client.connect();
        console.log('Connected successfully!');

        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema.sql...');
        await client.query(schemaSql);
        console.log('Database initialized successfully!');

    } catch (err) {
        console.error('--- DATABASE ERROR ---');
        console.error('Message:', err.message);
        console.error('Code:', err.code);
        console.error('Stack:', err.stack);
        console.error('-----------------------');
        console.log('\nTIP: "ECONNREFUSED" means PostgreSQL isn\'t running or host/port is wrong.');
        console.log('TIP: "28P01" or "password authentication failed" means password/user is wrong.');
    } finally {
        await client.end();
    }
}

runSchema();
