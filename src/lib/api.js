const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  request,
  me: () => request('/api/me'),
  signup: (body) => request('/api/auth/signup', { method: 'POST', body }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  forgotPassword: (body) => request('/api/auth/forgot-password', { method: 'POST', body }),
  resetPassword: (body) => request('/api/auth/reset-password', { method: 'POST', body }),
  verifyEmail: (token) => request(`/api/auth/verify-email?token=${encodeURIComponent(token)}`),
  completeOnboarding: (body) => request('/api/auth/complete-onboarding', { method: 'POST', body }),
  dashboard: () => request('/api/dashboard'),
  settings: () => request('/api/settings'),
  saveSettings: (body) => request('/api/settings', { method: 'PUT', body }),
  billing: () => request('/api/billing'),
  subscribe: (body) => request('/api/billing/subscribe', { method: 'POST', body }),
  cancelBilling: () => request('/api/billing/cancel', { method: 'POST' }),
  exportEntity: (entity) => request(`/api/export/${entity}`),
  deleteAccount: (body) => request('/api/account/delete', { method: 'POST', body }),
  createLink: (paymentId) => request(`/api/payment-links/${paymentId}`, { method: 'POST' }),
  confirmLink: (token) => request(`/api/paylinks/${token}/confirm`, { method: 'POST' }),
  customers: {
    list: () => request('/api/customers'),
    create: (body) => request('/api/customers', { method: 'POST', body }),
    update: (id, body) => request(`/api/customers/${id}`, { method: 'PUT', body }),
    remove: (id) => request(`/api/customers/${id}`, { method: 'DELETE' }),
    history: (id) => request(`/api/customers/${id}/history`),
  },
  bookings: {
    list: () => request('/api/bookings'),
    create: (body) => request('/api/bookings', { method: 'POST', body }),
    update: (id, body) => request(`/api/bookings/${id}`, { method: 'PUT', body }),
    remove: (id) => request(`/api/bookings/${id}`, { method: 'DELETE' }),
    status: (id, status) => request(`/api/bookings/${id}/status`, { method: 'POST', body: { status } }),
  },
  items: {
    list: () => request('/api/items'),
    create: (body) => request('/api/items', { method: 'POST', body }),
    update: (id, body) => request(`/api/items/${id}`, { method: 'PUT', body }),
    remove: (id) => request(`/api/items/${id}`, { method: 'DELETE' }),
    adjust: (id, delta) => request(`/api/items/${id}/adjust`, { method: 'POST', body: { delta } }),
  },
  payments: {
    list: () => request('/api/payments'),
    create: (body) => request('/api/payments', { method: 'POST', body }),
    update: (id, body) => request(`/api/payments/${id}`, { method: 'PUT', body }),
    remove: (id) => request(`/api/payments/${id}`, { method: 'DELETE' }),
    markPaid: (id) => request(`/api/payments/${id}/mark-paid`, { method: 'POST' }),
  },
};
