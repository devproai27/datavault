const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('datavault_token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getStats: () => request('/dashboard/stats'),
  getActivity: () => request('/dashboard/activity'),
  getVaultItems: () => request('/vault'),
  createVaultItem: (payload) =>
    request('/vault', { method: 'POST', body: JSON.stringify(payload) }),
  deleteVaultItem: (id) => request(`/vault/${id}`, { method: 'DELETE' }),
  getPlans: () => request('/teams/plans'),
  getMembers: () => request('/teams/members'),
};

export function setAuth(token, user) {
  localStorage.setItem('datavault_token', token);
  localStorage.setItem('datavault_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('datavault_token');
  localStorage.removeItem('datavault_user');
}

export function getStoredUser() {
  const raw = localStorage.getItem('datavault_user');
  return raw ? JSON.parse(raw) : null;
}
