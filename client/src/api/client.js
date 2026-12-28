const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 means the request never reached the server
    this.errors = errors; // { field: [messages] } from Zod
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// The only place that calls fetch. Returns the whole { success, data, meta } body.
export async function api(path, { method = 'GET', body, params, signal } = {}) {
  const query = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '')
  ).toString();

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}${query ? `?${query}` : ''}`, {
      method,
      signal,
      credentials: 'include', // send the httpOnly auth cookie
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
  }

  // a proxy or a sleeping server can answer with something that is not JSON
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    // a 401 outside /auth means the session ended while the user was browsing
    if (res.status === 401 && !path.startsWith('/auth/')) onUnauthorized();
    throw new ApiError(res.status, json?.message || 'Something went wrong. Please try again.', json?.errors);
  }
  return json;
}
