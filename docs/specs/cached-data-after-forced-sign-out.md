# Bug: the next user can see the previous user's data

**Status:** Draft · **Priority:** High · **Last updated:** 2026-12-23

## Problem

When the backend ends a session, the app shows the login screen but keeps the old user's profile,
groups and insights in memory. If someone else logs in on that phone, they can briefly see them.

## Cause

`src/context/AuthContext.tsx` has two ways to sign out, and only one clears cached data:

- `logout` calls `queryClient.clear()`.
- The handler given to `setSignedOutHandler` only calls `setUser(null)`.

## Fix

Clear the cache in the handler too:

```ts
setSignedOutHandler(() => {
  queryClient.clear();
  setUser(null);
});
```

Better still, have both paths call one shared function so they can't drift apart again.

## Done when

- [ ] Log in as A and open Profile. Invalidate A's refresh token on the backend and wait for the
      access token to expire. The app shows the login screen.
- [ ] Log in as B without restarting the app. None of A's data appears, even briefly.
- [ ] Normal logout still works.
