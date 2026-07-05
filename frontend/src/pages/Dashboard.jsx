import { useEffect, useState } from 'react';
import { api } from '../api/client';
import './Dashboard.css';

function StatCard({ label, value, sub, percent }) {
  return (
    <div className="stat-card card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
      {percent !== undefined && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getStats(), api.getActivity()])
      .then(([s, a]) => { setStats(s); setActivity(a); })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="error-msg">{error}</div>;
  if (!stats) return <div className="loading">Loading dashboard…</div>;

  return (
    <div className="dashboard">
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-sub">{stats.organization.name} · {stats.plan.name} plan</p>
        </div>
        <span className="badge badge-primary">{stats.user.role}</span>
      </header>

      <div className="grid-4">
        <StatCard
          label="Vault Items"
          value={stats.vaultItems}
          sub={`of ${stats.vaultItemLimit} allowed`}
          percent={Math.round((stats.vaultItems / stats.vaultItemLimit) * 100)}
        />
        <StatCard
          label="Storage Used"
          value={`${stats.storageUsedMb} MB`}
          sub={`of ${stats.storageLimitMb} MB`}
          percent={stats.storagePercent}
        />
        <StatCard
          label="Team Members"
          value={stats.teamMembers}
          sub={`of ${stats.teamMemberLimit} seats`}
        />
        <StatCard
          label="Weekly Activity"
          value={stats.weeklyActivity}
          sub="audit events (7 days)"
        />
      </div>

      <div className="grid-2 dashboard-panels">
        <div className="card">
          <h2>Plan Features</h2>
          <ul className="feature-list">
            {stats.plan.features.map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
          <div className="plan-price">
            ${stats.plan.priceMonthly}<span>/mo</span>
          </div>
        </div>

        <div className="card">
          <h2>Recent Activity</h2>
          <div className="activity-list">
            {activity.length === 0 && <p className="text-muted">No activity yet</p>}
            {activity.map((a) => (
              <div key={a.id} className="activity-item">
                <div className="activity-action">{formatAction(a.action)}</div>
                <div className="activity-meta">
                  {a.userName} · {new Date(a.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatAction(action) {
  const map = {
    'user.login': 'Signed in',
    'vault_item.created': 'Created vault item',
    'vault_item.viewed': 'Viewed vault item',
    'vault_item.deleted': 'Deleted vault item',
  };
  return map[action] || action;
}
