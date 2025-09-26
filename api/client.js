const API_BASE = process.env.REACT_APP_API_BASE || '';

async function request(path, options = {}) {
  if (!API_BASE) throw new Error('API base not configured');
  const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || '') : '';
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeader, ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${path} ${res.status}: ${text}`);
  }
  const ct = res.headers.get('content-type') || '';
  return ct.includes('application/json') ? res.json() : res.text();
}

export const api = {
  isConfigured: !!API_BASE,
  base: API_BASE,
  // Auth
  async login(email, password) {
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async register({ email, password, role = 'viewer', name, stateCode, district }) {
    return request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, role, name, stateCode, district }) });
  },
  // States
  async getStates() {
    return request('/states');
  },
  // News
  async getNews(params = {}) {
    const q = new URLSearchParams(params).toString();
    return request(`/news${q ? `?${q}` : ''}`);
  },
  // Sentinel Hub helpers (backend-proxied)
  async getSentinelToken() {
    return request('/sentinel-token');
  },
  async getSentinelConfig() {
    return request('/sentinel-config');
  },
};

