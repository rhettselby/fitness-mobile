# Bug: a temporary server error logs the user out

**Status:** Draft · **Priority:** High · **Last updated:** 2026-12-23
**Implement with:** `token-refresh-race.md` (same function)

## Problem

If the backend returns an error while the app is refreshing its login, such as a 503 during a
deploy, the app deletes the user's tokens and sends them to the login screen.

## Cause

In `src/api/client.ts`, `refreshTokens` treats every failed response as a rejected token:

```ts
if (!response.ok) {
  await tokenStorage.clear();
  onSignedOut?.();
```

Only a 401 means the backend rejected the token.

## Fix

```ts
if (response.status === 401) {
  await tokenStorage.clear();
  onSignedOut?.();
  return false;
}
// Anything else is temporary: keep the tokens and let the caller show an error.
if (!response.ok) throw new ApiError(`Request failed (${response.status})`, response.status);
```

Also remove the `.catch(() => false)`, so network errors reach the caller. Otherwise the app carries
on with an expired token. `/users/api/check-auth-jwt/` answers that with "not logged in" rather than
an error, and `AuthContext` then logs the user out anyway.

## Done when

| Refresh result | Tokens | User sees |
|---|---|---|
| 200 | Replaced | Nothing |
| 401 | Deleted | Login screen |
| 500 or 503 | Kept | An error, and can retry |
| No network | Kept | An error, and can retry |
