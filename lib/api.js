// lib/api.js
// Helper functions for calling API routes from frontend

const API_BASE = "/api";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...authHeaders(), ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ── Auth ──
export const auth = {
  login: (username, password) => request("/auth", { method: "POST", body: JSON.stringify({ username, password }) }),
  changePassword: (newPassword) => request("/auth", { method: "PUT", body: JSON.stringify({ newPassword }) }),
  setToken: (token) => localStorage.setItem("admin_token", token),
  clearToken: () => localStorage.removeItem("admin_token"),
  getToken,
};

// ── Registrations ──
export const registrations = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/registrations${q ? `?${q}` : ""}`);
  },
  get: (id) => request(`/registrations/${id}`),
  create: (data) => request("/registrations", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/registrations/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/registrations/${id}`, { method: "DELETE" }),
};

// ── Attendance ──
export const attendance = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/attendance${q ? `?${q}` : ""}`);
  },
  checkIn: (data) => request("/attendance", { method: "POST", body: JSON.stringify(data) }),
  checkOut: (id, data) => request(`/attendance/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/attendance/${id}`, { method: "DELETE" }),
};

// ── Orders ──
export const orders = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/orders${q ? `?${q}` : ""}`);
  },
  create: (data) => request("/orders", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/orders/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/orders/${id}`, { method: "DELETE" }),
};

// ── Stats ──
export const stats = {
  get: () => request("/stats"),
  resetAll: () => request("/stats", { method: "DELETE" }),
};

// ── CSV Export helper ──
export function downloadCSV(filename, headers, rows) {
  const csv = [headers.join(","), ...rows.map(r => r.map(c => `"${String(c || "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
