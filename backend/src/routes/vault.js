const express = require('express');
const { query } = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT v.*, u.full_name AS created_by_name
       FROM vault_items v
       JOIN users u ON u.id = v.created_by
       WHERE v.organization_id = $1
       ORDER BY v.updated_at DESC`,
      [req.user.organization_id]
    );
    res.json(rows.map(formatItem));
  } catch (err) {
    console.error('Vault list error:', err);
    res.status(500).json({ error: 'Failed to load vault items' });
  }
});

router.post('/', authenticate, async (req, res) => {
  const { title, description, category, fileSizeKb, tags } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  try {
    const { rows: planRows } = await query('SELECT max_vault_items FROM plans WHERE id = $1', [req.user.plan_id]);
    const { rows: countRows } = await query(
      'SELECT COUNT(*)::int AS count FROM vault_items WHERE organization_id = $1',
      [req.user.organization_id]
    );
    if (countRows[0].count >= planRows[0].max_vault_items) {
      return res.status(403).json({ error: 'Vault item limit reached. Upgrade your plan.' });
    }

    const sizeKb = fileSizeKb || 128;
    const { rows } = await query(
      `INSERT INTO vault_items (organization_id, created_by, title, description, category, file_size_kb, tags)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.user.organization_id, req.user.id, title, description || '', category || 'general', sizeKb, tags || []]
    );

    await query(
      'UPDATE organizations SET storage_used_mb = storage_used_mb + $1, updated_at = NOW() WHERE id = $2',
      [Math.ceil(sizeKb / 1024), req.user.organization_id]
    );
    await query(
      `INSERT INTO audit_logs (organization_id, user_id, action, resource_type, resource_id, metadata)
       VALUES ($1, $2, 'vault_item.created', 'vault_item', $3, $4)`,
      [req.user.organization_id, req.user.id, rows[0].id, JSON.stringify({ title })]
    );

    res.status(201).json(formatItem(rows[0]));
  } catch (err) {
    console.error('Vault create error:', err);
    res.status(500).json({ error: 'Failed to create vault item' });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM vault_items WHERE id = $1 AND organization_id = $2',
      [req.params.id, req.user.organization_id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Item not found' });

    await query('DELETE FROM vault_items WHERE id = $1', [req.params.id]);
    await query(
      'UPDATE organizations SET storage_used_mb = GREATEST(0, storage_used_mb - $1) WHERE id = $2',
      [Math.ceil(rows[0].file_size_kb / 1024), req.user.organization_id]
    );
    await query(
      `INSERT INTO audit_logs (organization_id, user_id, action, resource_type, resource_id, metadata)
       VALUES ($1, $2, 'vault_item.deleted', 'vault_item', $3, $4)`,
      [req.user.organization_id, req.user.id, req.params.id, JSON.stringify({ title: rows[0].title })]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Vault delete error:', err);
    res.status(500).json({ error: 'Failed to delete vault item' });
  }
});

function formatItem(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    fileSizeKb: row.file_size_kb,
    encryptionStatus: row.encryption_status,
    tags: row.tags,
    createdByName: row.created_by_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

module.exports = router;
