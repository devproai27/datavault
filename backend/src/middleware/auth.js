const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, organizationId: user.organization_id, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    const { rows } = await query(
      `SELECT u.*, o.name AS org_name, o.slug AS org_slug, o.plan_id, o.storage_used_mb,
              p.name AS plan_name, p.slug AS plan_slug, p.storage_limit_mb, p.max_vault_items, p.max_team_members
       FROM users u
       JOIN organizations o ON o.id = u.organization_id
       JOIN plans p ON p.id = o.plan_id
       WHERE u.id = $1`,
      [payload.id]
    );
    if (!rows[0]) return res.status(401).json({ error: 'User not found' });
    req.user = rows[0];
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

module.exports = { signToken, authenticate, requireAdmin };
