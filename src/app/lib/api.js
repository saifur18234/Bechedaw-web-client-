import { authClient } from "./auth-client";

export const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

let cachedToken = null;
let cachedAt = 0;
let tokenPromise = null;

// Single-flight: concurrent callers share one in-flight token request.
// Only the current promise may write/clear the cache, so a slower older
// request can never overwrite (or clear) a newer valid token.
export async function getToken(force = false) {
  if (!force && cachedToken && Date.now() - cachedAt < 4 * 60 * 1000) return cachedToken;
  if (tokenPromise) return tokenPromise;
  const myPromise = (async () => {
    try {
      const { data } = await authClient.token();
      const fresh = data?.token || null;
      if (tokenPromise === myPromise) {
        cachedToken = fresh;
        cachedAt = fresh ? Date.now() : 0;
      }
      return fresh;
    } catch {
      if (tokenPromise === myPromise) { cachedToken = null; cachedAt = 0; }
      return null;
    } finally {
      if (tokenPromise === myPromise) tokenPromise = null;
    }
  })();
  tokenPromise = myPromise;
  return myPromise;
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
async function fetchOnce(path, { method, body, token }) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(`${SERVER_URL}${path}`, {
      method, headers, body: body ? JSON.stringify(body) : undefined, credentials: "include",
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
  }
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const usedToken = auth ? await getToken() : null;
  let res = await fetchOnce(path, { method, body, token: usedToken });
  // On 401 only: drop the cached token, fetch a fresh one, retry exactly
  // once when a different token is obtained. Safe for mutations too — a 401
  // comes from auth middleware before any handler/side effect runs. 403,
  // 500 and 503 are never retried, and a persistent 401 surfaces as an error.
  if (auth && res.status === 401) {
    clearTokenCache();
    const freshToken = await getToken(true);
    if (freshToken && freshToken !== usedToken)
      res = await fetchOnce(path, { method, body, token: freshToken });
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
