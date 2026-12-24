// Feed tab: recent workouts with likes and comments.
// Web version: components/RecentWorkouts/index.tsx

import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, RefreshControl, ScrollView, Text } from 'react-native';

import { errorText } from '@/api/client';
import { getRecentWorkouts } from '@/api/workouts';
import { WorkoutCard } from '@/components/feed/WorkoutCard';
import { ui } from '@/lib/theme';

export default function FeedScreen() {
  const feed = useQuery({ queryKey: ['feed'], queryFn: getRecentWorkouts });

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      refreshControl={<RefreshControl refreshing={feed.isRefetching} onRefresh={() => void feed.refetch()} />}>
      <Text style={ui.title}>Feed</Text>
      {feed.isLoading && <ActivityIndicator />}
      {feed.isError && <Text style={ui.error}>{errorText(feed.error)}</Text>}
      {feed.data?.length === 0 && <Text style={ui.muted}>No workouts yet. Be the first!</Text>}
      {feed.data?.map((workout) => (
        <WorkoutCard key={`${workout.type}-${workout.id}`} workout={workout} />
      ))}
    </ScrollView>
  );
}
