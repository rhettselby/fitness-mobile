// Loads past leaderboard weeks.
// Web version: hooks/useLeaderboardHistory.ts

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { getHistoryWeek, getHistoryWeeks } from '@/api/leaderboard';

/**
 * Paging through past leaderboard weeks. `basePath` is a history endpoint without the
 * week: GLOBAL_HISTORY_PATH from api/leaderboard or groupHistoryPath(id) from api/groups.
 */
export function useLeaderboardHistory(basePath: string) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0); // position in the week list; 0 is the most recent past week

  const weeks = useQuery({
    queryKey: ['leaderboard-history', basePath],
    queryFn: () => getHistoryWeeks(basePath),
    enabled: open,
  });
  const weekStart = weeks.data?.[index];

  const week = useQuery({
    queryKey: ['leaderboard-history', basePath, weekStart],
    queryFn: () => getHistoryWeek(basePath, weekStart!),
    enabled: open && !!weekStart,
    staleTime: Infinity, // a past week never changes
  });

  return {
    open,
    loading: weeks.isLoading || week.isLoading,
    error: weeks.isError || week.isError ? 'Failed to load history. Please try again.' : '',
    week: week.data ?? null,
    hasOlder: index < (weeks.data?.length ?? 0) - 1,
    hasNewer: index > 0,
    // Open history on the most recent past week.
    show: () => {
      setIndex(0);
      setOpen(true);
    },
    hide: () => setOpen(false),
    older: () => setIndex((i) => i + 1),
    newer: () => setIndex((i) => i - 1),
  };
}

export type LeaderboardHistory = ReturnType<typeof useLeaderboardHistory>;
