import { useEffect, useState } from 'react';
import { api } from '../api/client';
import './Team.css';

export default function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMembers()
      .then(setMembers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading team…</div>;

  return (
    <div className="team-page">
      <header className="page-header">
        <div>
          <h1>Team</h1>
          <p className="page-sub">Organization members and role-based access</p>
        </div>
      </header>

      <div className="team-table card">
        <table>
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th>Role</th>
              <th>Last login</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className="member-cell">
                    <div className="member-avatar">{m.fullName[0]}</div>
                    {m.fullName}
                  </div>
                </td>
                <td>{m.email}</td>
                <td>
                  <span className={`badge badge-${m.role === 'admin' ? 'warning' : 'primary'}`}>
                    {m.role}
                  </span>
                </td>
                <td className="text-muted">
                  {m.lastLoginAt ? new Date(m.lastLoginAt).toLocaleDateString() : 'Never'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rbac-info card">
        <h3>RBAC Model</h3>
        <div className="rbac-grid">
          <div>
            <strong>Admin</strong>
            <p>Full vault access, team management, plan upgrades, audit log visibility.</p>
          </div>
          <div>
            <strong>Member</strong>
            <p>Create and view vault items within organization scope. No admin actions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
