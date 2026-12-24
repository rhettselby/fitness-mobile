# Bug: the app can hang on the splash screen

**Status:** Draft · **Priority:** Medium · **Last updated:** 2026-12-23
**Depends on:** `server-error-logs-user-out.md`

## Problem

On a slow connection, a logged-in user stares at the splash screen until the server replies. If
reading the saved login fails, the splash screen never goes away.

## Cause

At startup, `src/context/AuthContext.tsx` waits for `checkAuth()` before setting `isLoading` to
false, and `_layout.tsx` keeps the splash screen up until then. `tokenStorage.getUser()` is outside
the `try`, so an error there skips `setIsLoading(false)` completely.

## Fix

Trust the saved user first, then check with the server in the background:

1. Read the saved user. If there is one, set it and hide the splash screen right away.
2. Call `checkAuth()` in the background.
   - **Logged in:** update the user.
   - **Not logged in:** sign out and clear cached data.
   - **Error:** keep the saved user.
3. Put everything in `try`/`finally`, so `isLoading` always becomes false.
4. If the saved login can't be read, show the login screen.

**Watch out:** the user may log out, or log in as someone else, while the check is running. Ignore
its result if that happens, or it could undo what they just did.

## Done when

- [ ] In airplane mode, a logged-in user gets past the splash screen immediately.
- [ ] The same is true when the server takes 10 seconds to reply.
- [ ] If `getUser` is made to throw, the login screen appears.
- [ ] A user whose session has ended reaches the login screen shortly after opening the app.
- [ ] Logging out during the background check keeps the user logged out.
