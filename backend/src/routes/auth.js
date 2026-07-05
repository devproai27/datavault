const express = require('express');
const { query } = require('../config/db');
const { signToken } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const { rows } = await query(
      `SELECT u.*, o.name AS org_name, p.name AS plan_name
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       JOIN plans p ON p.id = o.plan_id
       WHERE u.email = $1`,
      [email.toLowerCase()]
    );
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const { rows: pwRows } = await query(
      'SELECT (password_hash = crypt($1, password_hash)) AS valid FROM users WHERE id = $2',
      [password, user.id]
    );
    if (!pwRows[0]?.valid) return res.status(401).json({ error: 'Invalid credentials' });

    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    await query(
      `INSERT INTO audit_logs (organization_id, user_id, action, resource_type, resource_id, metadata)
       VALUES ($1, $2, 'user.login', 'user', $2, $3)`,
      [user.organization_id, user.id, JSON.stringify({ method: 'password' })]
    );

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        organization: user.org_name,
        plan: user.plan_name,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/register', async (req, res) => {
  const { email, password, fullName, organizationName } = req.body;
  if (!email || !password || !fullName || !organizationName) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const slug = organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const orgResult = await query(
      'INSERT INTO organizations (name, slug, plan_id) VALUES ($1, $2, 1) RETURNING id',
      [organizationName, `${slug}-${Date.now()}`]
    );
    const orgId = orgResult.rows[0].id;

    const userResult = await query(
      `INSERT INTO users (email, password_hash, full_name, role, organization_id)
       VALUES ($1, crypt($2, gen_salt('bf')), $3, 'admin', $4) RETURNING *`,
      [email.toLowerCase(), password, fullName, orgId]
    );
    const user = userResult.rows[0];
    const token = signToken(user);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        organization: organizationName,
        plan: 'Starter',
      },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

module.exports = router;
