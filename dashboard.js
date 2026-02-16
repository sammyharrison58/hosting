const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.use(bodyParser.json());
const db = new sqlite3.Database(path.join(__dirname, 'hosting.db'));

// Price for a domain
const DOMAIN_PRICE = 12.99;

const HTML_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NexGen Hosting | Buy Domains</title>
    <style>
        :root {
            --primary: #6366f1;
            --secondary: #8b5cf6;
            --bg: #0f172a;
            --card: #1e293b;
            --text: #f8fafc;
            --text-dim: #94a3b8;
            --success: #22c55e;
            --error: #ef4444;
        }
        body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background-color: var(--bg);
            color: var(--text);
            margin: 0;
            padding: 2rem;
            min-height: 100vh;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 2rem;
        }
        .user-stats {
            background: var(--card);
            padding: 0.75rem 1.5rem;
            border-radius: 9999px;
            border: 1px solid rgba(255,255,255,0.1);
            font-weight: 600;
        }
        .balance-amount { color: var(--success); }
        
        .card {
            background: var(--card);
            padding: 2rem;
            border-radius: 1rem;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255,255,255,0.1);
            margin-bottom: 2rem;
        }
        h2 { margin-top: 0; font-size: 1.5rem; margin-bottom: 1rem; }
        
        .buy-form {
            display: flex;
            gap: 1rem;
            margin-bottom: 1.5rem;
        }
        input {
            flex: 1;
            background: rgba(0,0,0,0.2);
            border: 1px solid rgba(255,255,255,0.1);
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
            color: white;
            font-size: 1rem;
        }
        input:focus { outline: 2px solid var(--primary); border-color: transparent; }
        
        .btn {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            border-radius: 0.5rem;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.2s;
        }
        .btn:hover { transform: translateY(-1px); opacity: 0.9; }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }

        table {
            width: 100%;
            border-collapse: collapse;
        }
        th { text-align: left; padding: 1rem; color: var(--text-dim); border-bottom: 2px solid rgba(255,255,255,0.1); font-size: 0.75rem; text-transform: uppercase; }
        td { padding: 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); }
        
        .status {
            padding: 0.2rem 0.6rem;
            border-radius: 4px;
            font-size: 0.7rem;
            font-weight: bold;
            text-transform: uppercase;
        }
        .active { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
        
        .toast {
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            padding: 1rem 2rem;
            border-radius: 0.5rem;
            display: none;
            animation: slideUp 0.3s ease;
        }
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>NexGen Hosting</h1>
            <div class="user-stats">
                Balance: <span class="balance-amount" id="user-balance">$0.00</span>
            </div>
        </div>

        <div class="card">
            <h2>Register New Domain</h2>
            <p style="color: var(--text-dim); margin-bottom: 1.5rem;">Standard domain price: <strong>$12.99</strong></p>
            <div class="buy-form">
                <input type="text" id="domain-input" placeholder="example.com">
                <input type="text" id="name-input" placeholder="Website Name">
                <button class="btn" onclick="buyDomain()">Buy Now</button>
            </div>
        </div>

        <div class="card">
            <h2>Your Portfolio</h2>
            <table>
                <thead>
                    <tr>
                        <th>Domain</th>
                        <th>Website Name</th>
                        <th>Bought For</th>
                        <th>Status</th>
                        <th>Registered</th>
                    </tr>
                </thead>
                <tbody id="portfolio-body"></tbody>
            </table>
        </div>
    </div>

    <div id="toast" class="toast"></div>

    <script>
        // Use the first user in the DB for this demo
        const userId = 1;

        async function refresh() {
            try {
                // Get User Balance
                const userRes = await fetch('/api/user/' + userId);
                const user = await userRes.json();
                document.getElementById('user-balance').innerText = '$' + user.balance.toFixed(2);

                // Get Portfolio
                const sitesRes = await fetch('/api/sites/' + userId);
                const sites = await sitesRes.json();
                const tbody = document.getElementById('portfolio-body');
                tbody.innerHTML = '';
                sites.forEach(site => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = '<td>' + site.domain_name + '</td>' +
                                 '<td>' + site.website_name + '</td>' +
                                 '<td style="color: var(--success)">$' + (site.price || 0).toFixed(2) + '</td>' +
                                 '<td><span class="status active">' + site.status + '</span></td>' +
                                 '<td style="color: var(--text-dim)">' + new Date(site.created_at).toLocaleDateString() + '</td>';
                    tbody.appendChild(tr);
                });
            } catch (err) {
                console.error(err);
            }
        }

        async function buyDomain() {
            const domain = document.getElementById('domain-input').value;
            const name = document.getElementById('name-input').value;
            
            if(!domain || !name) return showToast('Please fill all fields', 'error');

            try {
                const res = await fetch('/api/buy-domain', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId, domain, name })
                });
                const result = await res.json();
                
                if(result.error) {
                    showToast(result.error, 'error');
                } else {
                    showToast('Domain registered successfully!', 'success');
                    document.getElementById('domain-input').value = '';
                    document.getElementById('name-input').value = '';
                    refresh();
                }
            } catch (err) {
                showToast('Failed to connect to server', 'error');
            }
        }

        function showToast(msg, type) {
            const toast = document.getElementById('toast');
            toast.innerText = msg;
            toast.style.display = 'block';
            toast.style.backgroundColor = type === 'success' ? '#22c55e' : '#ef4444';
            setTimeout(() => toast.style.display = 'none', 3000);
        }

        refresh();
    </script>
</body>
</html>
`;

// --- API Endpoints ---

// Get user info
app.get('/api/user/:id', (req, res) => {
    db.get('SELECT * FROM users WHERE id = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

// Get user websites
app.get('/api/sites/:userId', (req, res) => {
    db.all('SELECT * FROM websites WHERE user_id = ? ORDER BY created_at DESC', [req.params.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Buy domain action
app.post('/api/buy-domain', (req, res) => {
    const { userId, domain, name } = req.body;

    db.get('SELECT balance FROM users WHERE id = ?', [userId], (err, user) => {
        if (err || !user) return res.status(500).json({ error: 'User not found' });

        if (user.balance < DOMAIN_PRICE) {
            return res.status(400).json({ error: 'Insufficient balance ($' + DOMAIN_PRICE + ' required)' });
        }

        db.serialize(() => {
            db.run('BEGIN TRANSACTION');

            // 1. Deduct balance
            db.run('UPDATE users SET balance = balance - ? WHERE id = ?', [DOMAIN_PRICE, userId]);

            // 2. Add website
            db.run('INSERT INTO websites (user_id, domain_name, website_name, html_content, price) VALUES (?, ?, ?, ?, ?)',
                [userId, domain, name, '{}', DOMAIN_PRICE], (err) => {
                    if (err) {
                        db.run('ROLLBACK');
                        if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Domain already taken' });
                        return res.status(500).json({ error: err.message });
                    }

                    // 3. Record transaction
                    db.run('INSERT INTO transactions (user_id, amount, type, description) VALUES (?, ?, ?, ?)',
                        [userId, DOMAIN_PRICE, 'purchase', 'Domain registration: ' + domain]);

                    db.run('COMMIT', (err) => {
                        if (err) return res.status(500).json({ error: 'Transaction failed' });
                        res.json({ success: true });
                    });
                }
            );
        });
    });
});

app.get('/', (req, res) => res.send(HTML_TEMPLATE));

app.listen(port, () => {
    console.log('NexGen Dashboard running at http://localhost:' + port);
});
