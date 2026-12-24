// Leaderboard for one group.
// Web version: components/Groups/groupLeaderboard.tsx

import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, RefreshControl, ScrollView, Text } from 'react-native';

import { errorText } from '@/api/client';
import { getGroupLeaderboard, groupHistoryPath } from '@/api/groups';
import { HistoryNav } from '@/components/leaderboard/HistoryNav';
import { LeaderboardRow } from '@/components/leaderboard/LeaderboardRow';
import { useAuth } from '@/context/AuthContext';
import { useLeaderboardHistory } from '@/hooks/useLeaderboardHistory';
import { ui } from '@/lib/theme';

export default function GroupLeaderboardScreen() {
  // `name` comes along from the groups list so the header has a title right away.
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const groupId = Number(id);
  const { user } = useAuth();

  const current = useQuery({
    queryKey: ['groups', groupId, 'leaderboard'],
    queryFn: () => getGroupLeaderboard(groupId),
  });
  const history = useLeaderboardHistory(groupHistoryPath(groupId));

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
      <Stack.Screen options={{ title: name ?? 'Group' }} />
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
