import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, setAuth } from '../api/client';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: 'demo@datavault.io',
    password: 'demo1234',
    fullName: '',
    organizationName: '',
  });

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = mode === 'login'
        ? await api.login(form.email, form.password)
        : await api.register(form);
      setAuth(result.token, result.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <Link to="/" className="login-brand">🔐 DataVault</Link>
        <div className="login-card card">
          <h1>{mode === 'login' ? 'Welcome back' : 'Create workspace'}</h1>
          <p className="login-sub">
            {mode === 'login'
              ? 'Sign in to your secure data vault'
              : 'Start your free Starter plan today'}
          </p>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label>Full name</label>
                  <input value={form.fullName} onChange={update('fullName')} required />
                </div>
                <div className="form-group">
                  <label>Organization name</label>
                  <input value={form.organizationName} onChange={update('organizationName')} required />
                </div>
              </>
            )}
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={update('email')} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={form.password} onChange={update('password')} required />
            </div>
            <button type="submit" className="btn-primary login-btn" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="login-toggle">
            {mode === 'login' ? (
              <>No account? <button type="button" onClick={() => setMode('register')}>Register</button></>
            ) : (
              <>Have an account? <button type="button" onClick={() => setMode('login')}>Sign in</button></>
            )}
          </p>

          {mode === 'login' && (
            <div className="demo-hint">
              Demo: <code>demo@datavault.io</code> / <code>demo1234</code>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
