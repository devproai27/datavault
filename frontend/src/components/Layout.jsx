import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../api/client';
import './Layout.css';

export default function Layout() {
  const user = getStoredUser();
  const navigate = useNavigate();

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🔐</span>
          <span className="brand-name">DataVault</span>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Dashboard
          </NavLink>
          <NavLink to="/vault" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Vault
          </NavLink>
          <NavLink to="/team" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Team
          </NavLink>
          <NavLink to="/pricing" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Plans
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.fullName?.[0] || 'U'}</div>
            <div>
              <div className="user-name">{user?.fullName}</div>
              <div className="user-plan">{user?.plan} plan</div>
            </div>
          </div>
          <button className="btn-secondary logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
