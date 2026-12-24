// Current leaderboard and past weeks.
// Backend: /api/leaderboard/, /api/leaderboard/history/

import type { LeaderboardEntry, LeaderboardWeek } from '@/types';

import { api } from './client';

// History and group endpoints name the player `user`; the app uses `username` everywhere.
export type RankedRow = { rank: number; user: string; score: number };

export const toEntries = (rows: RankedRow[]): LeaderboardEntry[] =>
  rows.map(({ rank, user, score }) => ({ rank, username: user, score }));

// This week's top 10. The backend sends them in order without a rank.
export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const data = await api<{ leaderboard: { username: string; score: number }[] }>('/api/leaderboard/');
  return data.leaderboard.map(({ username, score }, i) => ({ rank: i + 1, username, score }));
}

// `basePath` is a history endpoint without the week: GLOBAL_HISTORY_PATH here,
// or groupHistoryPath(id) from ./groups.
export const GLOBAL_HISTORY_PATH = '/api/leaderboard/history';

// Archived weeks, newest first, as ISO dates of each week's Monday.
export const getHistoryWeeks = async (basePath: string) =>
  (await api<{ weeks: string[] }>(`${basePath}/`)).weeks;

export async function getHistoryWeek(basePath: string, weekStart: string): Promise<LeaderboardWeek> {
  const data = await api<{ week_start: string; week_end: string; leaderboard: RankedRow[] }>(
    `${basePath}/${weekStart}/`,
  );
  return { ...data, leaderboard: toEntries(data.leaderboard) };
}
