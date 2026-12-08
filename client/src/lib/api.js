// In dev, Vite proxies /api and /uploads to the Express server.
// In production set VITE_API_URL if the API lives on another domain.
export const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/, '');

export const asset = (url) => {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  if (url.startsWith('/uploads')) return API_BASE + url;
  return url;
};

const tokenKey = 'nafees_admin_token';
export const portfolioUpdateKey = 'nafees_portfolio_updated';

export const signalPortfolioUpdate = () => {
  try { localStorage.setItem(portfolioUpdateKey, Date.now().toString()); } catch {}
  try { window.dispatchEvent(new Event('portfolio:updated')); } catch {}
};

export const auth = {
  get: () => { try { return localStorage.getItem(tokenKey); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(tokenKey, t); } catch {} },
  clear: () => { try { localStorage.removeItem(tokenKey); } catch {} },
};

export async function api(path, { method = 'GET', body, admin = false, raw = false } = {}) {
  const headers = {};
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (admin) headers.Authorization = `Bearer ${auth.get()}`;
  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    cache: method === 'GET' ? 'no-store' : undefined,
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = raw ? res : await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function uploadFiles(files) {
  const fd = new FormData();
  [...files].forEach((f) => fd.append('files', f));
  const { urls } = await api('/admin/upload', { method: 'POST', body: fd, admin: true });
  return urls;
}
