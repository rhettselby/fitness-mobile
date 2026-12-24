// Adds a photo to a workout.
// Web version: ImageUploadSection in components/Add_Workout/index.tsx

import * as ExpoImagePicker from 'expo-image-picker';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, ui } from '@/lib/theme';
import type { PickedImage } from '@/types';

type Props = {
  value: PickedImage | null;
  onChange: (image: PickedImage | null) => void;
};

export function ImagePicker({ value, onChange }: Props) {
  const pick = async () => {
    // The system photo picker needs no permission prompt.
    const result = await ExpoImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (result.canceled) return;
    onChange({ uri: result.assets[0].uri });
  };

  if (!value) {
    return (
      <Pressable accessibilityRole="button" onPress={pick}>
        <Text style={ui.link}>Add photo (optional)</Text>
      </Pressable>
    );
  }

  return (
    <View style={ui.row}>
      <Image source={{ uri: value.uri }} style={styles.preview} />
      <Pressable accessibilityRole="button" onPress={() => onChange(null)}>
        <Text style={ui.link}>Remove photo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { width: 72, height: 72, borderRadius: radius },
});
