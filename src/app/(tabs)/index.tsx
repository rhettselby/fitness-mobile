// Leaderboard tab: this week's rankings and past weeks.
// Web version: components/Leaderboard/index.tsx

import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, RefreshControl, ScrollView, Text } from 'react-native';

import { errorText } from '@/api/client';
import { getLeaderboard, GLOBAL_HISTORY_PATH } from '@/api/leaderboard';
import { HistoryNav } from '@/components/leaderboard/HistoryNav';
import { LeaderboardRow } from '@/components/leaderboard/LeaderboardRow';
import { useAuth } from '@/context/AuthContext';
import { useLeaderboardHistory } from '@/hooks/useLeaderboardHistory';
import { ui } from '@/lib/theme';

export default function LeaderboardScreen() {
  const { user } = useAuth();
  const current = useQuery({ queryKey: ['leaderboard'], queryFn: getLeaderboard });
  const history = useLeaderboardHistory(GLOBAL_HISTORY_PATH);

  // Show the past week while history is open, otherwise this week.
  const rows = (history.open ? history.week?.leaderboard : current.data) ?? [];
  const loading = history.open ? history.loading : current.isLoading;
  const error = history.open ? history.error : current.isError ? errorText(current.error) : '';

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={current.isRefetching} onRefresh={() => void current.refetch()} />}>
      <Text style={ui.title}>Leaderboard</Text>
      <HistoryNav history={history} />
      {loading && <ActivityIndicator />}
      {!!error && <Text style={ui.error}>{error}</Text>}
      {!loading && !error && rows.length === 0 && (
        <Text style={ui.muted}>{history.open ? 'No past weeks yet.' : 'No scores yet.'}</Text>
      )}
      {rows.map((entry) => (
        <LeaderboardRow key={entry.username} entry={entry} isMe={entry.username === user?.username} />
      ))}
    </ScrollView>
  );
}
