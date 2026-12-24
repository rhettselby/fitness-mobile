# Bug: screens show old data until you pull to refresh

**Status:** Draft · **Priority:** Medium · **Last updated:** 2026-12-23

## Problem

A friend logs a workout. You reopen the app, or switch back to the Leaderboard tab, and still see
the old scores.

## Cause

React Query refetches when a browser window regains focus. React Native has no such event, and
nothing in the app replaces it. Tabs also stay loaded, so switching between them doesn't refetch.

## Fix

1. **Returning to the app.** In `src/app/_layout.tsx`:

```ts
useEffect(() => {
  const subscription = AppState.addEventListener('change', (state) =>
    focusManager.setFocused(state === 'active'),
  );
  return () => subscription.remove();
}, []);
```

2. **Switching tabs.** Add a small hook that uses `useFocusEffect` to refetch a screen's query if it
   is stale. Use it on Leaderboard, Feed, Groups, Profile and the group screen.
3. **Avoid constant requests.** Set a default `staleTime` of 30 seconds on the `QueryClient`.
4. **Keep the pull-to-refresh spinner for pulls.** Screens pass `isRefetching` to `RefreshControl`, so
   background refetches would show it too. Track pulls separately.

## Done when

- [ ] Change a score in the database, then background and reopen the app after 30 seconds. The new
      score appears without pulling.
- [ ] The same works when switching tabs.
- [ ] Switching tabs quickly doesn't send a request each time.
- [ ] The spinner only appears when the user pulls.
