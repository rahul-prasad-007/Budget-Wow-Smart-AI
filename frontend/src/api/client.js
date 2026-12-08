import { API_BASE } from "./config";

const getToken = () => localStorage.getItem("token");

export const setToken = (token) => {
  if (token) {
    localStorage.setItem("token", token);
  } else {
    localStorage.removeItem("token");
  }
};

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? (import.meta.env.PROD ? 90000 : 30000);
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch {
    const error = new Error(
      "Cannot reach the API server. Start the backend locally or check VITE_API_URL in production."
    );
    error.status = 0;
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    const error = new Error(
      data.message ||
        (response.status === 503
          ? "Server is temporarily unavailable."
          : "Request failed")
    );
    error.status = response.status;
    throw error;
  }

  return data;
};

export const authApi = {
  register: (name, email, password) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  googleStatus: () => request("/auth/google/status"),
  me: () => request("/auth/me"),
};

export const expenseApi = {
  getAll: () => request("/expenses"),
  create: (expense) =>
    request("/expenses", {
      method: "POST",
      body: JSON.stringify(expense),
    }),
  update: (id, expense) =>
    request(`/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(expense),
    }),
  delete: (id) =>
    request(`/expenses/${id}`, {
      method: "DELETE",
    }),
};

export const settingsApi = {
  get: () => request("/settings"),
  update: (limits) =>
    request("/settings", {
      method: "PUT",
      body: JSON.stringify({
        dailyLimit: limits.daily,
        monthlyLimit: limits.monthly,
        yearlyLimit: limits.yearly,
      }),
    }),
};

export const feedbackApi = {
  submit: (data) =>
    request("/feedback", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getAll: () => request("/feedback"),
};
