// Add workouts, change dates, likes, comments and photos.
// Backend: /api/fitness/

import { File } from 'expo-file-system';

import type { Comment, Exercise, PickedImage, Workout, WorkoutType } from '@/types';

import { api, json } from './client';

// The feed: the 10 most recent workouts from everyone.
export const getRecentWorkouts = async () =>
  (await api<{ workouts: Workout[] }>('/api/posts/recent-workouts/')).workouts;

// What the add endpoints return about the new workout.
export type CreatedWorkout = { id: number; date: string; score: number };

// The add endpoints read form fields, with the photo as an optional file part.
// `when` is the workout's date; without it the backend saves the workout as now.
const formBody = (
  fields: Record<string, string>,
  image?: PickedImage | null,
  when?: Date | null,
): RequestInit => {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  if (when) form.append('date', when.toISOString());
  // Expo's fetch uploads a File. It rejects React Native's { uri, name, type } part.
  if (image) form.append('image', new File(image.uri));
  return { method: 'POST', body: form };
};

export const addGym = async (
  activity: string,
  exercises: Exercise[],
  image?: PickedImage | null,
  when?: Date | null,
) =>
  (
    await api<{ gym: CreatedWorkout }>(
      '/api/fitness/add/gym/',
      formBody({ activity, exercises: JSON.stringify(exercises) }, image, when),
    )
  ).gym;

export const addCardio = async (
  activity: string,
  duration: number,
  image?: PickedImage | null,
  when?: Date | null,
) =>
  (
    await api<{ cardio: CreatedWorkout }>(
      '/api/fitness/add/cardio/',
      formBody({ activity, duration: String(duration) }, image, when),
    )
  ).cardio;

export type SportLevel = 'recreational' | 'competitive';

export const addSport = async (
  sport: string,
  duration: number,
  level: SportLevel,
  image?: PickedImage | null,
  when?: Date | null,
) =>
  (
    await api<{ sport: CreatedWorkout }>(
      '/api/fitness/add/sport/',
      formBody({ sport, duration: String(duration), level }, image, when),
    )
  ).sport;

// Adds a photo to a workout the user already logged.
export const addWorkoutImage = async (type: WorkoutType, id: number, image: PickedImage) =>
  (
    await api<{ image_url: string | null }>(
      `/api/fitness/api/add-image/${id}/`,
      formBody({ workout_type: type }, image),
    )
  ).image_url;

// Moves a workout to another date and returns the saved ISO datetime.
export const updateWorkoutDate = async (type: WorkoutType, id: number, date: Date) =>
  (
    await api<{ date: string }>(
      `/api/fitness/api/update_date/${id}/${type}/`,
      json({ date: date.toISOString() }, 'PATCH'),
    )
  ).date;

// Comments on one workout, newest first.
export const getComments = async (type: WorkoutType, id: number) =>
  (await api<{ comments: Comment[] }>(`/api/fitness/api/comments/${type}/${id}/`)).comments;

export const addComment = async (type: WorkoutType, id: number, text: string) =>
  (
    await api<{ comment: Comment }>(
      '/api/fitness/api/comments/',
      json({ workout_type: type, workout_id: id, text }),
    )
  ).comment;

// Likes the workout if the user hasn't yet, otherwise unlikes it.
export const toggleLike = (type: WorkoutType, id: number) =>
  api<{ liked: boolean; like_count: number }>(
    '/api/fitness/api/likes/',
    json({ workout_type: type, workout_id: id }),
  );
