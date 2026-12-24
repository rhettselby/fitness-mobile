// One person's rank, name and score.
// Web version: components/Leaderboard/Class.tsx

import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, ui } from '@/lib/theme';
import type { LeaderboardEntry } from '@/types';

type Props = {
  entry: LeaderboardEntry;
  // Highlights the logged-in user's own row.
  isMe?: boolean;
};

export function LeaderboardRow({ entry, isMe }: Props) {
  return (
    <View style={[ui.card, ui.row, isMe && styles.me]}>
      <Text style={styles.rank}>{entry.rank}</Text>
      <Text style={[ui.text, styles.name]} numberOfLines={1}>
        {entry.username}
      </Text>
      <Text style={styles.score}>{entry.score}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  me: { borderWidth: 2, borderColor: colors.primary },
  rank: { width: 32, fontSize: fontSize.lg, fontWeight: '700', color: colors.muted },
  name: { flex: 1, fontWeight: '600' },
  score: { fontSize: fontSize.md, fontWeight: '700', color: colors.primary },
});
