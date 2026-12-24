# Bug: two requests at once can log the user out

**Status:** Draft · **Priority:** Medium · **Last updated:** 2026-12-23
**Implement with:** `server-error-logs-user-out.md` (same function)

## Problem

Users are occasionally logged out for no clear reason. The window is a few milliseconds, so it is
rare and very hard to reproduce by hand.

## Cause

The backend cancels each refresh token once it is used, so only one refresh may run at a time.
`refreshTokens` in `src/api/client.ts` reads the token *before* checking whether one is running:

1. Request A is refreshing with token `R0`.
2. Request B reads `R0` and pauses at the `await`.
3. A finishes and stores `R1`. No refresh is running now.
4. B resumes and refreshes with `R0`, which is cancelled. The backend returns 401.

## Fix

Claim the lock first, then read the token. Move the current body into `doRefresh`, including the
token read, and wrap it:

```ts
const refreshTokens = (): Promise<boolean> => {
  refreshing ??= doRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
};
```

There must be no `await` before `refreshing ??=`.

## Done when

- [ ] Several requests made with an expired token cause exactly one refresh.
- [ ] A second request started at any point during a refresh never reuses the old token.

The second check needs a script or automated test with a fake `fetch` and fake storage: start a
second request 0 to 45 ms after the first and check that nobody is signed out. The current code
fails at some of those delays. The project has no test runner yet, and this would be a good first test.
