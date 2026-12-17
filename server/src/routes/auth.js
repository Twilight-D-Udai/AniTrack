import { Router } from 'express';
import { query, seedUserDefaults } from '../db/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { hashPassword, verifyPassword, signToken } from '../utils/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function formatUser(u) {
  return { id: u.id, username: u.username, email: u.email, created_at: u.created_at };
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !username.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    const existing = await query(
      'SELECT id FROM users WHERE LOWER(email) = $1 OR LOWER(username) = $2',
      [cleanEmail, cleanUsername.toLowerCase()]
    );
    if (existing.rows.length) {
      return res.status(409).json({ error: 'Username or email is already registered' });
    }

    const passwordHash = hashPassword(password);
    const { rows } = await query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [cleanUsername, cleanEmail, passwordHash]
    );
    const user = rows[0];
    await seedUserDefaults(user.id, cleanUsername);

    const token = signToken({ id: user.id, username: user.username, email: user.email });
    res.status(201).json({ token, user: formatUser(user) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { identifier, email, password } = req.body;
    const loginKey = (identifier || email || '').trim().toLowerCase();
    if (!loginKey || !password) {
      return res.status(400).json({ error: 'Email/username and password are required' });
    }

    const { rows } = await query(
      'SELECT * FROM users WHERE LOWER(email) = $1 OR LOWER(username) = $1',
      [loginKey]
    );
    if (!rows.length || !verifyPassword(password, rows[0].password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = rows[0];
    const token = signToken({ id: user.id, username: user.username, email: user.email });
    res.json({ token, user: formatUser(user) });
  })
);

router.post(
  '/demo',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT * FROM users WHERE email = $1', ['demo@anitrack.app']);
    if (!rows.length) {
      return res.status(404).json({ error: 'Demo account is not configured' });
    }
    const user = rows[0];
    const token = signToken({ id: user.id, username: user.username, email: user.email });
    res.json({ token, user: formatUser(user) });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      'SELECT id, username, email, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(rows[0]);
  })
);

export default router;
