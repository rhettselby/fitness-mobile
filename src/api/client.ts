// authFetch: adds the login token to requests and refreshes it when it expires.
// Web version: utils/auth.ts

import { API_URL } from '@/lib/config';
import { tokenStorage } from '@/lib/tokenStorage';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

// The message to show for a failed request: the backend's own words when it
// answered, otherwise the request never got there.
export const errorText = (error: unknown) =>
  error instanceof ApiError
    ? error.message
    : "Couldn't reach the server. Check your connection and try again.";

// AuthContext registers this so a rejected refresh token logs the user out everywhere.
let onSignedOut: (() => void) | null = null;
export const setSignedOutHandler = (handler: (() => void) | null) => {
  onSignedOut = handler;
};

// True if the JWT's exp claim has passed (or is within 10 seconds).
const isExpired = (token: string): boolean => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
    return payload.exp * 1000 < Date.now() + 10_000;
  } catch {
    return true;
  }
};

// Shared by concurrent callers: the backend rotates and blacklists refresh
// tokens, so two refreshes with the same token would fail the second one.
let refreshing: Promise<boolean> | null = null;

const refreshTokens = async (): Promise<boolean> => {
  const refresh = await tokenStorage.getRefreshToken();
  if (!refresh) return false;
  refreshing ??= fetch(`${API_URL}/api/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
    .then(async (response) => {
      if (!response.ok) {
        await tokenStorage.clear();
        onSignedOut?.();
        return false;
      }
      const data = await response.json();
      await tokenStorage.setTokens(data.access, data.refresh ?? refresh);
      return true;
    })
    .catch(() => false) // network trouble: keep the tokens and try again later
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

// fetch() with the Bearer token. Refreshes the access token first if it has
// expired (some endpoints answer an expired token as anonymous instead of 401)
// and once more on a 401. If the refresh token is rejected too, logs out.
export const authFetch = async (path: string, init: RequestInit = {}): Promise<Response> => {
  const send = async () => {
    const headers = new Headers(init.headers);
    const token = await tokenStorage.getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return fetch(`${API_URL}${path}`, { ...init, headers });
  };
  const token = await tokenStorage.getAccessToken();
  if (token && isExpired(token)) await refreshTokens();
  const response = await send();
  if (response.status === 401 && (await refreshTokens())) return send();
  return response;
};

// The backend reports problems as `error`, `Error`, `message` or form `errors`.
const errorMessage = (data: any, status: number): string => {
  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([field, messages]) => `${field}: ${[messages].flat().join(', ')}`)
      .join('. ');
  }
  return data?.error ?? data?.Error ?? data?.message ?? `Request failed (${status})`;
};

// authFetch + JSON parsing. Throws ApiError on an HTTP error or `success: false`.
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await authFetch(path, init);
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.success === false) {
    throw new ApiError(errorMessage(data, response.status), response.status);
  }
  return data as T;
}

// Request options for sending a JSON body.
export const json = (body: unknown, method = 'POST'): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
