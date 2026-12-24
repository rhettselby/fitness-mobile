// Form for logging a sport workout.
// Web version: components/Add_Workout/index.tsx

import { type PropsWithChildren, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import type { SportLevel } from '@/api/workouts';
import { colors, spacing, ui } from '@/lib/theme';

export type SportValues = { sport: string; duration: number; level: SportLevel };

type Props = PropsWithChildren<{
  submitting: boolean;
  onSubmit: (values: SportValues) => void;
}>;

const LEVELS: SportLevel[] = ['recreational', 'competitive'];

// `children` (the shared time and photo pickers) render between the fields and the save button.
export function SportForm({ submitting, onSubmit, children }: Props) {
  const [sport, setSport] = useState('');
  const [duration, setDuration] = useState('');
  const [level, setLevel] = useState<SportLevel>('recreational');
  const [error, setError] = useState('');

  const submit = () => {
    const minutes = Number(duration);
    if (!sport.trim()) return setError('Please enter a sport.');
    if (!Number.isInteger(minutes) || minutes <= 0) {
      return setError('Please enter the duration in whole minutes.');
    }
    setError('');
    onSubmit({ sport: sport.trim(), duration: minutes, level });
  };

  return (
    <View style={{ gap: spacing.md }}>
      <TextInput
        style={ui.input}
        value={sport}
        onChangeText={setSport}
        placeholder="Sport, e.g. Basketball"
        placeholderTextColor={colors.muted}
      />
      <TextInput
        style={ui.input}
        value={duration}
        onChangeText={setDuration}
        placeholder="Duration (minutes)"
        placeholderTextColor={colors.muted}
        keyboardType="number-pad"
      />
      <View style={ui.row}>
        {LEVELS.map((option) => (
          <Pressable
            key={option}
            style={[ui.buttonOutline, level === option && { borderColor: colors.primary }]}
            accessibilityRole="button"
            accessibilityState={{ selected: level === option }}
            onPress={() => setLevel(option)}>
            <Text style={[ui.buttonOutlineText, level !== option && { color: colors.muted }]}>
              {option}
            </Text>
          </Pressable>
        ))}
      </View>
      {children}
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Pressable style={[ui.button, submitting && ui.disabled]} onPress={submit} disabled={submitting}>
        <Text style={ui.buttonText}>{submitting ? 'Saving…' : 'Save sport'}</Text>
      </Pressable>
    </View>
  );
}
