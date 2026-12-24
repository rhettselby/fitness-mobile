# Bug: retrying a failed save logs the workout twice

**Status:** Draft · **Priority:** High · **Last updated:** 2026-12-23
**Depends on:** `workout-date-ignored.md` in the backend repo

## Problem

A user picks a custom time and taps Save. If the connection drops at the wrong moment, they see an
error and tap Save again. They now have two workouts and double the points.

## Cause

`src/app/(tabs)/add-workout.tsx` saves in two requests: create the workout, then change its date.
If the second fails, the whole save is reported as failed, but the workout already exists.

## Fix

Send the date with the create request, so there is only one thing that can fail.

1. Deploy the backend change that makes the add endpoints accept `date`.
2. Give `addGym`, `addCardio` and `addSport` an optional date, sent as
   `date.toISOString()`. Leave it out when the user didn't pick a time.
3. Remove the `updateWorkoutDate` call from the save. The profile calendar still uses that function.

## Done when

- [ ] Saving with a custom time sends exactly one request.
- [ ] The workout appears on the chosen day and time.
- [ ] With the backend stopped, Save shows an error. Starting it and saving again creates one workout.

## Not covered

If the server saves the workout but its reply is lost, a retry still creates a duplicate. Fixing
that needs the app to send a unique ID with each save and the backend to ignore repeats.
