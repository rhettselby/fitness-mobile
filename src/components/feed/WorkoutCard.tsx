// One workout in the feed, with its like button.
// Web version: components/RecentWorkouts/index.tsx

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { toggleLike } from '@/api/workouts';
import { colors, fontSize, radius, spacing, ui } from '@/lib/theme';
import type { Workout } from '@/types';

import { Comments } from './Comments';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function WorkoutCard({ workout }: { workout: Workout }) {
  const queryClient = useQueryClient();
  const [showComments, setShowComments] = useState(false);

  const like = useMutation({
    mutationFn: () => toggleLike(workout.type, workout.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['feed'] }),
  });

  return (
    <View style={ui.card}>
      <View style={[ui.row, styles.spread]}>
        <Text style={styles.username}>{workout.username}</Text>
        <Text style={ui.muted}>{formatDate(workout.date)}</Text>
      </View>

      <Text style={ui.text}>
        {workout.activity}
        {workout.duration ? ` · ${workout.duration} min` : ''}
      </Text>
      <Text style={ui.muted}>
        {workout.type} · {workout.score} pts{workout.verified ? ' · verified' : ''}
      </Text>

      {!!workout.image_url && <Image source={{ uri: workout.image_url }} style={styles.image} />}

      <View style={[ui.row, styles.actions]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={workout.liked ? 'Unlike' : 'Like'}
          onPress={() => like.mutate()}
          disabled={like.isPending}>
          <Text style={[ui.link, workout.liked && styles.liked]}>
            {workout.liked ? '♥' : '♡'} {workout.like_count}
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setShowComments((shown) => !shown)}>
          <Text style={ui.link}>Comments ({workout.comment_count})</Text>
        </Pressable>
      </View>

      {showComments && <Comments workout={workout} />}
    </View>
  );
}

const styles = StyleSheet.create({
  spread: { justifyContent: 'space-between' },
  username: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
  image: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius },
  actions: { gap: spacing.xl },
  liked: { color: colors.danger },
});
