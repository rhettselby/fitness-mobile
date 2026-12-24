// Form for logging a gym workout.
// Web version: components/Add_Workout/index.tsx

import { type PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, spacing, ui } from '@/lib/theme';
import type { Exercise } from '@/types';

export type GymValues = { activity: string; exercises: Exercise[] };

type Props = PropsWithChildren<{
  submitting: boolean;
  onSubmit: (values: GymValues) => void;
}>;

const EMPTY_EXERCISE = { name: '', sets: '', reps: '', weight: '' };

// `children` (the shared time and photo pickers) render between the fields and the save button.
export function GymForm({ submitting, onSubmit, children }: Props) {
  const [activity, setActivity] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [draft, setDraft] = useState(EMPTY_EXERCISE);
  const [error, setError] = useState('');

  const addExercise = () => {
    const [sets, reps, weight] = [Number(draft.sets), Number(draft.reps), Number(draft.weight)];
    if (!draft.name.trim()) return setError('Please enter an exercise name.');
    if (!(sets >= 1) || !(reps >= 1) || !(weight >= 0)) {
      return setError('Please enter valid sets, reps and weight.');
    }
    setError('');
    // Every set gets the same reps and weight, as on the web app.
    const exercise = { name: draft.name.trim(), sets: Array.from({ length: sets }, () => ({ reps, weight })) };
    setExercises((list) => [...list, exercise]);
    setDraft(EMPTY_EXERCISE);
  };

  const submit = () => {
    if (!activity.trim()) return setError('Please enter an activity.');
    setError('');
    onSubmit({ activity: activity.trim(), exercises });
  };

  return (
    <View style={{ gap: spacing.md }}>
      <TextInput
        style={ui.input}
        value={activity}
        onChangeText={setActivity}
        placeholder="Activity, e.g. Leg day"
        placeholderTextColor={colors.muted}
      />

      <Text style={ui.muted}>Exercises (optional)</Text>
      {exercises.map((exercise, index) => (
        <View key={index} style={[ui.row, styles.spread]}>
          <Text style={ui.text}>
            {exercise.name}: {exercise.sets.length} × {exercise.sets[0].reps} @ {exercise.sets[0].weight}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setExercises((list) => list.filter((_, i) => i !== index))}>
            <Text style={ui.link}>Remove</Text>
          </Pressable>
        </View>
      ))}
      <TextInput
        style={ui.input}
        value={draft.name}
        onChangeText={(name) => setDraft({ ...draft, name })}
        placeholder="Exercise, e.g. Squat"
        placeholderTextColor={colors.muted}
      />
      <View style={ui.row}>
        {(['sets', 'reps', 'weight'] as const).map((field) => (
          <TextInput
            key={field}
            style={[ui.input, styles.number]}
            value={draft[field]}
            onChangeText={(value) => setDraft({ ...draft, [field]: value })}
            placeholder={field}
            placeholderTextColor={colors.muted}
            keyboardType={field === 'weight' ? 'decimal-pad' : 'number-pad'}
          />
        ))}
        <Pressable style={ui.buttonOutline} accessibilityRole="button" onPress={addExercise}>
          <Text style={ui.buttonOutlineText}>Add</Text>
        </Pressable>
      </View>

      {children}
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Pressable style={[ui.button, submitting && ui.disabled]} onPress={submit} disabled={submitting}>
        <Text style={ui.buttonText}>{submitting ? 'Saving…' : 'Save gym workout'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  spread: { justifyContent: 'space-between' },
  number: { flex: 1 },
});
