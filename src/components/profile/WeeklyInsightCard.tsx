// This week's AI insight.
// Web version: components/ProfilePage/WeeklyInsightCard.tsx

import { useQuery } from '@tanstack/react-query';
import { ActivityIndicator, Text, View } from 'react-native';

import { errorText } from '@/api/client';
import { getLatestInsight } from '@/api/insights';
import { ui } from '@/lib/theme';

// Parse as local time: new Date("2026-09-21") is UTC midnight, which shows as Sep 20 in the US.
const formatDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function WeeklyInsightCard() {
  const { data: insight, isLoading, error } = useQuery({
    queryKey: ['insight'],
    queryFn: getLatestInsight,
  });

  return (
    <View style={ui.card}>
      <Text style={ui.muted}>
        {insight ? `Weekly insight · week of ${formatDay(insight.week_start)}` : 'Weekly insight'}
      </Text>
      {isLoading && <ActivityIndicator />}
      {!!error && <Text style={ui.error}>{errorText(error)}</Text>}
      {insight === null && (
        <Text style={ui.text}>Your first insight arrives after your first full week.</Text>
      )}
      {insight && (
        <>
          <Text style={ui.heading}>{insight.headline}</Text>
          {!!insight.detail && <Text style={ui.text}>{insight.detail}</Text>}
        </>
      )}
    </View>
  );
}
