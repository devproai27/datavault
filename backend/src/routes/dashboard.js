const express = require('express');
const { query } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', authenticate, async (req, res) => {
  try {
    const orgId = req.user.organization_id;
    const [items, members, logs, plan] = await Promise.all([
      query('SELECT COUNT(*)::int AS count, COALESCE(SUM(file_size_kb), 0)::int AS total_kb FROM vault_items WHERE organization_id = $1', [orgId]),
      query('SELECT COUNT(*)::int AS count FROM users WHERE organization_id = $1', [orgId]),
      query('SELECT COUNT(*)::int AS count FROM audit_logs WHERE organization_id = $1 AND created_at > NOW() - INTERVAL \'7 days\'', [orgId]),
      query('SELECT * FROM plans WHERE id = $1', [req.user.plan_id]),
    ]);

    const storageUsedMb = Math.round(req.user.storage_used_mb);
    const storageLimitMb = plan.rows[0].storage_limit_mb;
    const itemCount = items.rows[0].count;
    const itemLimit = plan.rows[0].max_vault_items;

    res.json({
      vaultItems: itemCount,
      vaultItemLimit: itemLimit,
      teamMembers: members.rows[0].count,
      teamMemberLimit: plan.rows[0].max_team_members,
      weeklyActivity: logs.rows[0].count,
      storageUsedMb,
      storageLimitMb,
      storagePercent: Math.min(100, Math.round((storageUsedMb / storageLimitMb) * 100)),
      plan: {
        name: plan.rows[0].name,
        slug: plan.rows[0].slug,
        priceMonthly: parseFloat(plan.rows[0].price_monthly),
        features: plan.rows[0].features,
      },
      organization: {
        name: req.user.org_name,
        slug: req.user.org_slug,
      },
      user: {
        fullName: req.user.full_name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

router.get('/activity', authenticate, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT a.*, u.full_name AS user_name
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.user_id
       WHERE a.organization_id = $1
       ORDER BY a.created_at DESC
       LIMIT 20`,
      [req.user.organization_id]
    );
    res.json(rows.map((r) => ({
      id: r.id,
      action: r.action,
      userName: r.user_name,
      resourceType: r.resource_type,
      metadata: r.metadata,
      createdAt: r.created_at,
    })));
  } catch (err) {
    console.error('Activity error:', err);
    res.status(500).json({ error: 'Failed to load activity' });
  }
});

module.exports = router;
