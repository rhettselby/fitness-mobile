// List, join and create groups, plus group leaderboards.
// Backend: /groups/

import type { Group } from '@/types';

import { api, json } from './client';
import { type RankedRow, toEntries } from './leaderboard';

// The groups the logged-in user belongs to.
export const getGroups = async () => (await api<{ groups: Group[] }>('/groups/')).groups;

export const joinGroup = (id: number) =>
  api<{ message: string }>(`/groups/join_group/${id}/`, { method: 'POST' });

export const createGroup = (name: string, motto: string) =>
  api<{ message: string }>('/groups/create_group/', json({ name, motto: motto || null }));

export const getGroupLeaderboard = async (id: number) =>
  toEntries((await api<{ leaderboard: RankedRow[] }>(`/groups/get_leaderboard/${id}/`)).leaderboard);

// History base path for useLeaderboardHistory.
export const groupHistoryPath = (id: number) => `/groups/leaderboard_history/${id}`;
