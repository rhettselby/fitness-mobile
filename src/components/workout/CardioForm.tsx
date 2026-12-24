// Form for logging a cardio workout.
// Web version: components/Add_Workout/index.tsx

import { type PropsWithChildren, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { colors, spacing, ui } from '@/lib/theme';

export type CardioValues = { activity: string; duration: number };

type Props = PropsWithChildren<{
  submitting: boolean;
  onSubmit: (values: CardioValues) => void;
}>;

// `children` (the shared time and photo pickers) render between the fields and the save button.
export function CardioForm({ submitting, onSubmit, children }: Props) {
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    const minutes = Number(duration);
    if (!activity.trim()) return setError('Please enter an activity.');
    if (!(minutes > 0)) return setError('Please enter a duration greater than 0.');
    setError('');
    onSubmit({ activity: activity.trim(), duration: minutes });
  };

  return (
    <View style={{ gap: spacing.md }}>
      <TextInput
        style={ui.input}
        value={activity}
        onChangeText={setActivity}
        placeholder="Activity, e.g. Running"
        placeholderTextColor={colors.muted}
      />
      <TextInput
        style={ui.input}
        value={duration}
        onChangeText={setDuration}
        placeholder="Duration (minutes)"
        placeholderTextColor={colors.muted}
        keyboardType="decimal-pad"
      />
      {children}
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Pressable style={[ui.button, submitting && ui.disabled]} onPress={submit} disabled={submitting}>
        <Text style={ui.buttonText}>{submitting ? 'Saving…' : 'Save cardio'}</Text>
      </Pressable>
    </View>
  );
}
