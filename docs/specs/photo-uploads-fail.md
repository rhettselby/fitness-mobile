# Bug: photo uploads fail

**Status:** Draft · **Priority:** High · **Last updated:** 2026-12-23

## Problem

Saving a workout with a photo always fails. The user sees "Couldn't reach the server", even though
the server is fine. The workout isn't saved either.

## Cause

`formBody` in `src/api/workouts.ts` attaches the photo as `{ uri, name, type }`. That is React
Native's own upload format. Expo 58 replaces the global `fetch` with its own version, which rejects
that format with `Unsupported FormDataPart implementation`.

The `as unknown as Blob` cast hid the mismatch from TypeScript.

## Fix

1. Run `npx expo install expo-file-system`.
2. Attach a `File`, which Expo's `fetch` accepts:

```ts
import { File } from 'expo-file-system';

if (image) form.append('image', new File(image.uri));
```

3. Remove the cast. If TypeScript still complains, work out why instead of casting again.

**Alternative considered:** setting `EXPO_PUBLIC_USE_RN_FETCH=1` brings the old `fetch` back. It is
one line, but it affects every request and is easy to forget in a cloud build.

## Done when

- [ ] Gym, cardio and sport workouts each save with a photo, and it shows in the feed.
- [ ] A photo taken on an iPhone (HEIC) uploads.
- [ ] Saving without a photo still works.
- [ ] `addWorkoutImage` uses the same code path.

Test on a real iPhone as well as the simulator.
