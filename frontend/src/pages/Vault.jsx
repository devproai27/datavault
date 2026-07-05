import { useEffect, useState } from 'react';
import { api } from '../api/client';
import './Vault.css';

const CATEGORIES = ['general', 'finance', 'legal', 'hr', 'security', 'product'];

export default function Vault() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'general', tags: '' });

  function loadItems() {
    api.getVaultItems()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadItems(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await api.createVaultItem({
        title: form.title,
        description: form.description,
        category: form.category,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        fileSizeKb: Math.floor(Math.random() * 2000) + 128,
      });
      setForm({ title: '', description: '', category: 'general', tags: '' });
      setShowForm(false);
      loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this vault item?')) return;
    try {
      await api.deleteVaultItem(id);
      loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="loading">Loading vault…</div>;

  return (
    <div className="vault-page">
      <header className="page-header">
        <div>
          <h1>Vault</h1>
          <p className="page-sub">Secure document storage with encryption at rest</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add item'}
        </button>
      </header>

      {error && <div className="error-msg">{error}</div>}

      {showForm && (
        <form className="vault-form card" onSubmit={handleCreate}>
          <h2>New vault item</h2>
          <div className="form-group">
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Tags (comma-separated)</label>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="finance, quarterly" />
            </div>
          </div>
          <button type="submit" className="btn-primary">Save to vault</button>
        </form>
      )}

      <div className="vault-grid">
        {items.map((item) => (
          <div key={item.id} className="vault-item card">
            <div className="vault-item-header">
              <span className={`badge badge-${categoryColor(item.category)}`}>{item.category}</span>
              <span className="encryption-badge">🔒 {item.encryptionStatus}</span>
            </div>
            <h3>{item.title}</h3>
            <p className="vault-desc">{item.description}</p>
            <div className="vault-tags">
              {item.tags?.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
            <div className="vault-meta">
              <span>{formatSize(item.fileSizeKb)}</span>
              <span>by {item.createdByName}</span>
            </div>
            <button className="btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
          </div>
        ))}
      </div>

      {items.length === 0 && !showForm && (
        <div className="empty-state card">
          <p>No vault items yet. Add your first secure document.</p>
        </div>
      )}
    </div>
  );
}

function formatSize(kb) {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

function categoryColor(cat) {
  const map = { finance: 'warning', legal: 'primary', security: 'success', hr: 'primary' };
  return map[cat] || 'primary';
}
