const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'hosting.db'));

async function verifyDatabase() {
    console.log('--- Database Verification ---');

    // 1. Insert a test user
    const insertUser = () => new Promise((resolve, reject) => {
        db.run(`INSERT INTO users (email, password) VALUES (?, ?)`,
            ['test@example.com', 'securepassword123'], function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        console.log('User already exists, skipping insertion.');
                        resolve(null);
                    } else {
                        reject(err);
                    }
                } else {
                    console.log(`User inserted with ID: ${this.lastID}`);
                    resolve(this.lastID);
                }
            });
    });

    // 2. Insert a test website
    const insertWebsite = (userId) => new Promise((resolve, reject) => {
        if (!userId) {
            // Get existing user ID if insertion was skipped
            db.get(`SELECT id FROM users WHERE email = ?`, ['test@example.com'], (err, row) => {
                if (err) reject(err);
                userId = row.id;
                createSite(userId);
            });
        } else {
            createSite(userId);
        }

        function createSite(uid) {
            const htmlContent = JSON.stringify({ title: "My Awesome Site", theme: "dark" });
            db.run(`INSERT INTO websites (user_id, domain_name, website_name, html_content, status) VALUES (?, ?, ?, ?, ?)`,
                [uid, 'mysite.com', 'My Awesome Site', htmlContent, 'active'], function (err) {
                    if (err) {
                        if (err.message.includes('UNIQUE constraint failed')) {
                            console.log('Website already exists, skipping insertion.');
                            resolve();
                        } else {
                            reject(err);
                        }
                    } else {
                        console.log(`Website inserted with ID: ${this.lastID}`);
                        resolve();
                    }
                });
        }
    });

    // 3. Query all data
    const queryData = () => new Promise((resolve, reject) => {
        console.log('\n--- Current Database State ---');
        db.all(`
            SELECT u.email, w.domain_name, w.website_name, w.status 
            FROM users u 
            JOIN websites w ON u.id = w.user_id
        `, [], (err, rows) => {
            if (err) reject(err);
            console.table(rows);
            resolve();
        });
    });

    try {
        const userId = await insertUser();
        await insertWebsite(userId);
        await queryData();
        console.log('\nVerification complete! The database is working perfectly.');
    } catch (err) {
        console.error('Verification failed:', err.message);
    } finally {
        db.close();
    }
}

verifyDatabase();
