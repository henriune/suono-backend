// server/server.js
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const db = require('./db');

const app = express();
const PORT = 4000;

app.use(cors());              // allow your React app (http://localhost:5173) to call this
app.use(express.json());      // parse JSON bodies

// Helper: find user by email
function findUserByEmail(email) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
            if (err) return reject(err);
            resolve(row || null);
        });
    });
}

// Helper: create user
function insertUser({ name, email, businessName, passwordHash }) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO users (name, email, business_name, password_hash) VALUES (?, ?, ?, ?)',
            [name, email, businessName, passwordHash],
            function (err) {
                if (err) return reject(err);
                resolve({
                    id: this.lastID,
                    name,
                    email,
                    businessName,
                });
            }
        );
    });
}

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, businessName, password } = req.body;

        if (!name || !email || !businessName || !password) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Is email already used?
        const existing = await findUserByEmail(email);
        if (existing) {
            return res.status(409).json({ message: 'Ky email është përdorur tashmë' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await insertUser({ name, email, businessName, passwordHash });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            businessName: user.businessName,
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Gabim serveri gjatë regjistrimit' });
    }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Vendos email dhe fjalëkalim' });
        }

        const user = await findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ message: 'Kredencialet janë të pasakta' });
        }

        const ok = await bcrypt.compare(password, user.password_hash);
        if (!ok) {
            return res.status(401).json({ message: 'Kredencialet janë të pasakta' });
        }

        // For now we just return basic info (no JWT/session yet)
        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            businessName: user.business_name,
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Gabim serveri gjatë logimit' });
    }
});

app.listen(PORT, () => {
    console.log(`Auth server running on http://localhost:${PORT}`);
});
