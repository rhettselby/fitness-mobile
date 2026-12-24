# Bug: synced workouts don't show up in the app

**Status:** Draft · **Priority:** Medium · **Last updated:** 2026-12-23

## Problem

A user taps **Sync now** and sees "Synced 3 workouts from Whoop". The leaderboard, feed and profile
still show the old data.

## Cause

`run` in `src/app/connections.tsx` only refetches the connection status. A sync also changes scores
and workouts.

## Fix

After a successful sync, invalidate the queries it affects:

```ts
for (const key of ['leaderboard', 'groups', 'feed', 'profile']) {
  queryClient.invalidateQueries({ queryKey: [key] });
}
```

`['groups']` also covers each group's leaderboard. Do this for sync only, because connecting and
disconnecting don't change workouts straight away.

## Done when

- [ ] After a sync that adds workouts, all four screens are up to date without pulling to refresh.
- [ ] A failed sync shows its error and refetches only the status.

This is separate from `stale-data.md`. That covers changes made elsewhere, and this covers a change
the app made itself.
