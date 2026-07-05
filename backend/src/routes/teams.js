const express = require('express');
const { query } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/plans', async (_req, res) => {
  try {
    const { rows } = await query('SELECT * FROM plans ORDER BY price_monthly ASC');
    res.json(rows.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      priceMonthly: parseFloat(p.price_monthly),
      storageLimitMb: p.storage_limit_mb,
      maxVaultItems: p.max_vault_items,
      maxTeamMembers: p.max_team_members,
      features: p.features,
    })));
  } catch (err) {
    console.error('Plans error:', err);
    res.status(500).json({ error: 'Failed to load plans' });
  }
});

router.get('/members', authenticate, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id, email, full_name, role, last_login_at, created_at
       FROM users WHERE organization_id = $1 ORDER BY created_at ASC`,
      [req.user.organization_id]
    );
    res.json(rows.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.full_name,
      role: u.role,
      lastLoginAt: u.last_login_at,
      createdAt: u.created_at,
    })));
  } catch (err) {
    console.error('Members error:', err);
    res.status(500).json({ error: 'Failed to load team members' });
  }
});

module.exports = router;
