// ─── Public API client ────────────────────────────────────────────────────────
// NEXT_PUBLIC_API_URL defaults to /api (same-origin, single-port deployment).
// Override in .env for standalone backend setups.

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export { API_URL };

/**
 * Thin fetch wrapper for public (unauthenticated) API calls.
 * @param {string} path   e.g. "/homepage", "/cranes/tower-crane"
 * @param {RequestInit} options
 */
export async function apiFetch(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;

  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  let json = null;
  try { json = await res.json(); } catch { /* no JSON body */ }

  if (!res.ok || (json && json.success === false)) {
    const message = json?.message || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return json;
}

export default apiFetch;
