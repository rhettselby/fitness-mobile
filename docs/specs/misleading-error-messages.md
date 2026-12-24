# Bug: every unexpected error says "Couldn't reach the server"

**Status:** Draft · **Priority:** Medium · **Last updated:** 2026-12-23

## Problem

Bugs in the app are reported as connection problems. The photo upload bug showed "Couldn't reach
the server" while the server was fine. That misleads users and hides the real error from us.

## Cause

`errorText` in `src/api/client.ts` assumes anything that isn't an `ApiError` is a network failure.

## Fix

1. Add a `NetworkError` class. In `client.ts`, wrap `fetch` so a failure throws a `NetworkError`
   that keeps the original error as its `cause`.
2. Make `errorText` tell three cases apart:

| Error | Message |
|---|---|
| `ApiError` | The backend's message |
| `NetworkError` | "Couldn't reach the server. Check your connection and try again." |
| Anything else | "Something went wrong. Please try again." |

3. Log the original error for the last two with `console.warn`, including the `cause`. Expo's `fetch`
   also throws for bad request bodies, so a `NetworkError` isn't always a connection problem.

Log where the error is caught, not inside `errorText`. That runs on every render and would repeat
the log.

## Done when

- [ ] With the backend stopped, the user sees the connection message.
- [ ] A wrong password still shows the backend's message.
- [ ] A deliberate `throw new Error('test')` in an API function shows "Something went wrong", and
      the real error appears once in the Metro log.
- [ ] Tokens and passwords are never logged.
