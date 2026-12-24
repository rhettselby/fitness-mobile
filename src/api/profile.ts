// View and edit the profile.
// Backend: /api/profile/profile-jwt/, editprofile-jwt/

import type { Profile, User, Workout } from '@/types';

import { api, json } from './client';

export type ProfileData = { user: User; profile: Profile; workouts: Workout[] };

// The logged-in user's details and every workout they have logged, newest first.
export const getProfile = () => api<ProfileData>('/api/profile/profile-jwt/');

// `birthday` is an ISO date (YYYY-MM-DD) or null to clear it.
export const editProfile = async (profile: { bio: string; location: string; birthday: string | null }) =>
  (await api<{ profile: Profile }>('/api/profile/editprofile-jwt/', json(profile))).profile;
