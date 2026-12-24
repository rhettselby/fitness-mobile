# Bug: a typed exercise is lost if you don't tap Add

**Status:** Draft · **Priority:** Medium · **Last updated:** 2026-12-23

## Problem

A user types an exercise, forgets to tap **Add**, and taps **Save gym workout**. The workout saves
without that exercise, the form clears, and there is no warning.

## Cause

In `src/components/workout/GymForm.tsx`, `submit` sends only the `exercises` list. The exercise
being typed lives separately in `draft`, which is ignored.

## Fix

When the user taps Save, look at `draft`:

| Draft | Behavior |
|---|---|
| All four fields empty | Save as normal |
| Valid | Include it in the workout, then save |
| Partly filled or invalid | Don't save. Show the same message as Add |

Move the checks out of `addExercise` into one function that both buttons use, so the rules match.
Pass the final list straight to `onSubmit`. State set with `setExercises` isn't available until the
next render.

## Done when

- [ ] Typing a full exercise and tapping Save includes it exactly once.
- [ ] A name with no sets or reps shows an error, and nothing is saved.
- [ ] Saving with no exercises still works.
- [ ] If the save fails and the user retries, the exercise isn't added twice.
