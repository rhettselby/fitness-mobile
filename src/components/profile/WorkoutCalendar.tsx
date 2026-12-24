// Month view of logged workouts.
// Web version: components/ProfilePage/WorkoutCalendar.tsx

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing, ui } from '@/lib/theme';
import type { Workout } from '@/types';

import { ChangeWorkoutDate } from './ChangeWorkoutDate';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const workoutKey = (workout: Workout) => `${workout.type}-${workout.id}`;

export function WorkoutCalendar({ workouts }: { workouts: Workout[] }) {
  // The first day of the month on show.
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [editing, setEditing] = useState<string | null>(null); // workoutKey of the date being changed

  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  // This month's workouts, grouped by day of the month (in the phone's time zone).
  const byDay = new Map<number, Workout[]>();
  for (const workout of workouts) {
    const date = new Date(workout.date);
    if (date.getFullYear() !== year || date.getMonth() !== monthIndex) continue;
    byDay.set(date.getDate(), [...(byDay.get(date.getDate()) ?? []), workout]);
  }

  // Blank cells before the 1st so it lands under its weekday, then one cell per day.
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(month.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const changeMonth = (offset: number) => {
    setMonth(new Date(year, monthIndex + offset, 1));
    setSelectedDay(null);
    setEditing(null);
  };

  return (
    <View style={ui.card}>
      <View style={[ui.row, styles.header]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => changeMonth(-1)}>
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Text style={ui.heading}>
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => changeMonth(1)}>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((weekday, i) => (
          <Text key={i} style={[ui.muted, styles.weekday]}>
            {weekday}
          </Text>
        ))}
        {cells.map((day, i) =>
          day === null ? (
            <View key={i} style={styles.cell} />
          ) : (
            <Pressable
              key={i}
              style={[styles.cell, day === selectedDay && styles.selected]}
              accessibilityRole="button"
              accessibilityLabel={`${day}, ${byDay.get(day)?.length ?? 0} workouts`}
              onPress={() => {
                setSelectedDay(day);
                setEditing(null);
              }}>
              <Text style={ui.text}>{day}</Text>
              <View style={[styles.dot, byDay.has(day) && styles.dotOn]} />
            </Pressable>
          ),
        )}
      </View>

      {selectedDay !== null && !byDay.has(selectedDay) && (
        <Text style={ui.muted}>No workouts on this day.</Text>
      )}
      {selectedDay !== null &&
        byDay.get(selectedDay)?.map((workout) => (
          <View key={workoutKey(workout)} style={styles.workout}>
            <View style={[ui.row, styles.header]}>
              <Text style={ui.text}>
                {workout.activity} · {workout.type}
                {workout.duration ? ` · ${workout.duration} min` : ''}
              </Text>
              {/* The backend can only move gym, cardio and sport workouts. */}
              {workout.type !== 'booze' && editing !== workoutKey(workout) && (
                <Pressable accessibilityRole="button" onPress={() => setEditing(workoutKey(workout))}>
                  <Text style={ui.link}>Change date</Text>
                </Pressable>
              )}
            </View>
            {editing === workoutKey(workout) && (
              <ChangeWorkoutDate workout={workout} onDone={() => setEditing(null)} />
            )}
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { justifyContent: 'space-between' },
  arrow: { fontSize: fontSize.xl, color: colors.primary, paddingHorizontal: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', paddingVertical: spacing.xs },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: spacing.xs },
  selected: { backgroundColor: colors.background, borderRadius: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  dotOn: { backgroundColor: colors.primary },
  workout: { gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
});
