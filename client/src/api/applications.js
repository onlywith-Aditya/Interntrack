// All calls to the backend live here, so components never build URLs themselves.
const BASE = '/api/applications';

// Shared helper: sends the request, and turns any non-2xx response into a thrown
// Error carrying the server's { error } message, so components can show it.
async function request(path = '', options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (res.status === 204) return null; // DELETE: success with no body

  let data = null;
  try {
    data = await res.json();
  } catch {
    // the server did not send JSON (e.g. it is not running)
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status}). Is the server running?`);
  }
  return data;
}

export function getApplications({ status = '', q = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const query = params.toString();
  return request(query ? `?${query}` : '');
}

export const getDueToday = () => request('/due');
export const getStats = () => request('/stats');
export const getApplication = (id) => request(`/${id}`);

export const createApplication = (data) =>
  request('', { method: 'POST', body: JSON.stringify(data) });

export const updateApplication = (id, data) =>
  request(`/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteApplication = (id) => request(`/${id}`, { method: 'DELETE' });

// Same lists as the backend model, used for dropdowns.
export const PLATFORMS = ['LinkedIn', 'Internshala', 'Unstop', 'Company site', 'Other'];
export const STATUSES = ['Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected'];

// Dates are stored as midnight UTC, so format them in UTC to avoid off-by-one days.
export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// Today as YYYY-MM-DD in the user's local time (for date inputs).
export function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
