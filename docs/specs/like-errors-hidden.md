# Bug: a failed like does nothing

**Status:** Draft · **Priority:** Low · **Last updated:** 2026-12-23

## Problem

If liking a workout fails, the heart doesn't change and no message appears. The web app had the same
bug, and it looked like the button was broken.

## Cause

`src/components/feed/WorkoutCard.tsx` never reads `like.error`.

## Fix

Show the error under the like and comment buttons, as `Comments.tsx` already does:

```tsx
{like.isError && <Text style={ui.error}>{errorText(like.error)}</Text>}
```

The message clears on the next tap, because React Query resets the error when a new attempt starts.

## Done when

- [ ] With the backend stopped, tapping the heart shows an error on that card only.
- [ ] After the backend is back, tapping again likes the workout and removes the error.

**Not in scope:** changing the heart instantly, before the server replies.
