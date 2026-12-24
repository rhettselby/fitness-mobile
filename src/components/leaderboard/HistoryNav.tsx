// Moves between leaderboard weeks.
// Web version: components/LeaderboardHistory/HistoryNav.tsx

import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { LeaderboardHistory } from '@/hooks/useLeaderboardHistory';
import { ui } from '@/lib/theme';

// Parse as local time: new Date("2026-09-21") is UTC midnight, which shows as Sep 20 in the US.
const formatDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

type Props = { history: LeaderboardHistory };

/** A "History" button that becomes previous/next week controls once history is open. */
export function HistoryNav({ history }: Props) {
  if (!history.open) {
    return (
      <View style={ui.row}>
        <Pill label="History" onPress={history.show} />
      </View>
    );
  }

  return (
    <View style={[ui.row, styles.wrap]}>
      <Pill
        label="←"
        accessibilityLabel="Previous week"
        onPress={history.older}
        disabled={!history.hasOlder || history.loading}
      />
      <Text style={[ui.text, styles.week]}>
        {history.week ? `Week of ${formatDay(history.week.week_start)}` : 'History'}
      </Text>
      <Pill
        label="→"
        accessibilityLabel="Next week"
        onPress={history.newer}
        disabled={!history.hasNewer || history.loading}
      />
      <Pill label="Current week" onPress={history.hide} />
    </View>
  );
}

type PillProps = { label: string; accessibilityLabel?: string; onPress: () => void; disabled?: boolean };

function Pill({ label, accessibilityLabel, onPress, disabled }: PillProps) {
  return (
    <Pressable
      style={[ui.buttonOutline, disabled && ui.disabled]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}>
      <Text style={ui.buttonOutlineText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flexWrap: 'wrap' },
  week: { fontWeight: '600', minWidth: 120, textAlign: 'center' },
});
