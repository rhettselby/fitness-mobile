// Add Workout tab: pick gym, cardio or sport, then fill in the form.
// Web version: components/Add_Workout/index.tsx

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { errorText } from '@/api/client';
import { addCardio, addGym, addSport, type CreatedWorkout } from '@/api/workouts';
import { CardioForm } from '@/components/workout/CardioForm';
import { GymForm } from '@/components/workout/GymForm';
import { ImagePicker } from '@/components/workout/ImagePicker';
import { SportForm } from '@/components/workout/SportForm';
import { TimePicker } from '@/components/workout/TimePicker';
import { colors, ui } from '@/lib/theme';
import type { PickedImage } from '@/types';

const TYPES = ['gym', 'cardio', 'sport'] as const;
type AddableType = (typeof TYPES)[number];

export default function AddWorkoutScreen() {
  const queryClient = useQueryClient();
  const [type, setType] = useState<AddableType>('gym');
  const [when, setWhen] = useState<Date | null>(null); // null means "now"
  const [image, setImage] = useState<PickedImage | null>(null);
  const [formKey, setFormKey] = useState(0); // bumped after a save to give the form a clean slate

  const save = useMutation({
    mutationFn: (create: () => Promise<CreatedWorkout>) => create(),
    onSuccess: (workout) => {
      setWhen(null);
      setImage(null);
      setFormKey((key) => key + 1);
      queryClient.invalidateQueries(); // the leaderboard, feed and profile all changed
      Alert.alert('Workout saved', `You earned ${workout.score} points.`);
    },
  });

  // Shared by all three forms; shown between a form's fields and its save button.
  const extras = (
    <>
      <TimePicker value={when} onChange={setWhen} />
      <ImagePicker value={image} onChange={setImage} />
      {save.isError && <Text style={ui.error}>{errorText(save.error)}</Text>}
    </>
  );

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <Text style={ui.title}>Add Workout</Text>

      <View style={ui.row}>
        {TYPES.map((option) => (
          <Pressable
            key={option}
            style={[ui.buttonOutline, styles.type, type === option && styles.typeSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected: type === option }}
            onPress={() => {
              setType(option);
              save.reset();
            }}>
            <Text style={[ui.buttonOutlineText, type === option && styles.typeSelectedText]}>
              {option}
            </Text>
          </Pressable>
        ))}
      </View>

      {type === 'gym' && (
        <GymForm
          key={formKey}
          submitting={save.isPending}
          onSubmit={({ activity, exercises }) => save.mutate(() => addGym(activity, exercises, image, when))}>
          {extras}
        </GymForm>
      )}
      {type === 'cardio' && (
        <CardioForm
          key={formKey}
          submitting={save.isPending}
          onSubmit={({ activity, duration }) => save.mutate(() => addCardio(activity, duration, image, when))}>
          {extras}
        </CardioForm>
      )}
      {type === 'sport' && (
        <SportForm
          key={formKey}
          submitting={save.isPending}
          onSubmit={({ sport, duration, level }) =>
            save.mutate(() => addSport(sport, duration, level, image, when))
          }>
          {extras}
        </SportForm>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  type: { flex: 1 },
  typeSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeSelectedText: { color: colors.onPrimary },
});
