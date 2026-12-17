const API_BASE = '/api';
const TOKEN_KEY = 'anitrack_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/')) {
      setAuthToken(null);
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  demoLogin: () => request('/auth/demo', { method: 'POST' }),
  me: () => request('/auth/me'),

  // External Online Lookups (AniList, TVMaze, iTunes)
  externalSearch: (q, type = 'anime') =>
    request(`/external/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(type)}`),
  importAniList: (username) =>
    request('/external/anilist-import', {
      method: 'POST',
      body: JSON.stringify({ username }),
    }),

  // Titles
  getTitles: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/titles${query ? `?${query}` : ''}`);
  },
  getTitle: (id) => request(`/titles/${id}`),
  createTitle: (payload) =>
    request('/titles', { method: 'POST', body: JSON.stringify(payload) }),
  updateTitle: (id, payload) =>
    request(`/titles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  incrementProgress: (id, payload = { delta: 1 }) =>
    request(`/titles/${id}/progress`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  reorderRankings: (orderedIds) =>
    request('/titles/rankings/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  deleteTitle: (id) => request(`/titles/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => request('/categories'),
  createCategory: (payload) =>
    request('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  // Tags
  getTags: () => request('/tags'),
  createTag: (payload) =>
    request('/tags', { method: 'POST', body: JSON.stringify(payload) }),
  deleteTag: (id) => request(`/tags/${id}`, { method: 'DELETE' }),

  // Watch History
  getHistory: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/history${query ? `?${query}` : ''}`);
  },
  logHistory: (payload) =>
    request('/history', { method: 'POST', body: JSON.stringify(payload) }),
  deleteHistory: (id) => request(`/history/${id}`, { method: 'DELETE' }),

  // Stats
  getStats: () => request('/stats'),

  // Preferences
  getPreferences: () => request('/preferences'),
  updatePreferences: (payload) =>
    request('/preferences', { method: 'PUT', body: JSON.stringify(payload) }),
};
