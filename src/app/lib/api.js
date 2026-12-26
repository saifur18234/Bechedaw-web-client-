import { authClient } from "./auth-client";

export const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

let cachedToken = null;
let cachedAt = 0;
export async function getToken(force = false) {
  if (!force && cachedToken && Date.now() - cachedAt < 4 * 60 * 1000) return cachedToken;
  try {
    const { data } = await authClient.token();
    cachedToken = data?.token || null;
    cachedAt = Date.now();
    return cachedToken;
  } catch { return null; }
}
export function clearTokenCache() { cachedToken = null; cachedAt = 0; }

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

/**
 * Central API client. Deliberately NEVER clears the auth session/token on
 * ordinary failures (network errors, Stripe redirects, timeouts) — only an
 * explicit sign-out does that. A 401 surfaces as an error the UI can show.
 */
export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(`${SERVER_URL}${path}`, {
      method, headers, body: body ? JSON.stringify(body) : undefined, credentials: "include",
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
  }
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  return data;
}
export const api = {
  get: (p, o) => apiFetch(p, { ...o, method: "GET" }),
  post: (p, body, o) => apiFetch(p, { ...o, method: "POST", body }),
  patch: (p, body, o) => apiFetch(p, { ...o, method: "PATCH", body }),
  put: (p, body, o) => apiFetch(p, { ...o, method: "PUT", body }),
  delete: (p, o) => apiFetch(p, { ...o, method: "DELETE" }),
};
export const formatBDT = (n) => `৳${Number(n || 0).toLocaleString("en-IN")}`;
export const passwordOk = (p) => /.{6,}/.test(p || "") && /[A-Z]/.test(p) && /[a-z]/.test(p);
export const dashboardFor = (user) =>
  user?.role === "admin" ? "/dashboard/admin" : user?.role === "seller" ? "/dashboard/seller" : "/dashboard/user";
