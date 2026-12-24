// Edits the date of a logged workout.
// Web version: components/ProfilePage/ChangeWorkoutDate.tsx

import DateTimePicker from '@react-native-community/datetimepicker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { errorText } from '@/api/client';
import { updateWorkoutDate } from '@/api/workouts';
import { spacing, ui } from '@/lib/theme';
import type { Workout } from '@/types';

type Props = {
  workout: Workout;
  // Called after saving or cancelling.
  onDone: () => void;
};

export function ChangeWorkoutDate({ workout, onDone }: Props) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(() => new Date(workout.date));

  const save = useMutation({
    mutationFn: () => updateWorkoutDate(workout.type, workout.id, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      onDone();
    },
  });

  // Only the day changes: keep the workout's original time of day.
  const pickDay = (picked: Date) => {
    const next = new Date(workout.date);
    next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
    setDate(next);
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={ui.row}>
        <Text style={ui.muted}>Move to</Text>
        <DateTimePicker
          value={date}
          mode="date"
          display="compact"
          maximumDate={new Date()}
          onValueChange={(_event, picked) => pickDay(picked)}
        />
        <Pressable
          style={[ui.buttonOutline, save.isPending && ui.disabled]}
          accessibilityRole="button"
          onPress={() => save.mutate()}
          disabled={save.isPending}>
          <Text style={ui.buttonOutlineText}>{save.isPending ? 'Saving…' : 'Save'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onDone}>
          <Text style={ui.link}>Cancel</Text>
        </Pressable>
      </View>
      {save.isError && <Text style={ui.error}>{errorText(save.error)}</Text>}
    </View>
  );
}
