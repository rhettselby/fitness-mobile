// Weekly insights.
// Backend: /api/insights/

import type { WeeklyInsight } from '@/types';

import { api } from './client';

// The most recent insight, or null before the user's first one.
export const getLatestInsight = async () =>
  (await api<{ insight: WeeklyInsight | null }>('/api/insights/latest/')).insight;

// Recent insights, newest first.
export const getInsightHistory = async () =>
  (await api<{ insights: WeeklyInsight[] }>('/api/insights/')).insights;
