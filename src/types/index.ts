// Shared types: User, Workout, Exercise, Comment, Group, LeaderboardEntry and WeeklyInsight.

export type User = { id: number; username: string };

export type WorkoutType = 'gym' | 'cardio' | 'sport' | 'booze';

// A workout as the feed and the profile return it. The feed-only fields are optional.
export type Workout = {
  id: number;
  type: WorkoutType;
  activity: string;
  date: string; // ISO datetime
  duration: number | null; // minutes; gym workouts have none
  image_url: string | null;
  username?: string;
  score?: number;
  comment_count?: number;
  like_count?: number;
  liked?: boolean;
  verified?: boolean;
  level?: string;
};

export type Exercise = {
  name: string;
  sets: { reps: number; weight: number }[];
};

export type Comment = {
  id: number;
  user: { username: string };
  text: string;
  created_at: string;
};

export type Group = { id: number; name: string; motto: string | null };

export type LeaderboardEntry = { rank: number; username: string; score: number };

// One archived leaderboard week (global or for a group).
export type LeaderboardWeek = {
  week_start: string; // ISO date of the week's Monday
  week_end: string;
  leaderboard: LeaderboardEntry[];
};

export type WeeklyInsight = {
  id: number;
  week_start: string;
  week_end: string;
  headline: string;
  detail: string;
  theme: string;
  stats: Record<string, unknown>;
  created_at: string;
};

export type Profile = {
  bio: string | null;
  location: string | null;
  birthday: string | null; // ISO date
};

export type WearableProvider = 'whoop' | 'oura' | 'strava';

// A photo chosen on the device. The upload reads the file at this address.
export type PickedImage = { uri: string };
