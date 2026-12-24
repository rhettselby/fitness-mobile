// Comment list and input for one workout.
// Web version: components/RecentWorkouts/index.tsx

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { errorText } from '@/api/client';
import { addComment, getComments } from '@/api/workouts';
import { colors, spacing, ui } from '@/lib/theme';
import type { Workout } from '@/types';

const MAX_LENGTH = 200; // the backend rejects longer comments

export function Comments({ workout }: { workout: Workout }) {
  const queryClient = useQueryClient();
  const queryKey = ['comments', workout.type, workout.id];
  const [text, setText] = useState('');

  const comments = useQuery({ queryKey, queryFn: () => getComments(workout.type, workout.id) });

  const post = useMutation({
    mutationFn: () => addComment(workout.type, workout.id, text.trim()),
    onSuccess: () => {
      setText('');
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['feed'] }); // the card's comment count
    },
  });

  const error = comments.error ?? post.error;
  const canPost = !!text.trim() && !post.isPending;

  return (
    <View style={styles.container}>
      {comments.isLoading && <ActivityIndicator />}
      {comments.data?.length === 0 && <Text style={ui.muted}>No comments yet.</Text>}
      {comments.data?.map((comment) => (
        <Text key={comment.id} style={ui.text}>
          <Text style={styles.author}>{comment.user.username} </Text>
          {comment.text}
        </Text>
      ))}
      {!!error && <Text style={ui.error}>{errorText(error)}</Text>}

      <View style={ui.row}>
        <TextInput
          style={[ui.input, styles.input]}
          value={text}
          onChangeText={setText}
          placeholder="Add a comment"
          placeholderTextColor={colors.muted}
          maxLength={MAX_LENGTH}
        />
        <Pressable
          style={[ui.buttonOutline, !canPost && ui.disabled]}
          onPress={() => post.mutate()}
          disabled={!canPost}>
          <Text style={ui.buttonOutlineText}>Post</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  author: { fontWeight: '700' },
  input: { flex: 1, paddingVertical: spacing.sm },
});
