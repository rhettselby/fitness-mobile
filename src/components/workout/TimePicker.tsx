// Workout date and time picker.
// Web version: TimePickerSection in components/Add_Workout/index.tsx

import DateTimePicker from '@react-native-community/datetimepicker';
import { Pressable, Text, View } from 'react-native';

import { ui } from '@/lib/theme';

type Props = {
  // null means "now", the default for a new workout.
  value: Date | null;
  onChange: (value: Date | null) => void;
};

export function TimePicker({ value, onChange }: Props) {
  if (!value) {
    return (
      <Pressable accessibilityRole="button" onPress={() => onChange(new Date())}>
        <Text style={ui.link}>Edit time (optional)</Text>
      </Pressable>
    );
  }

  return (
    <View style={ui.row}>
      <DateTimePicker
        value={value}
        mode="datetime"
        display="compact"
        maximumDate={new Date()}
        onValueChange={(_event, date) => onChange(date)}
      />
      <Pressable accessibilityRole="button" onPress={() => onChange(null)}>
        <Text style={ui.link}>Use now</Text>
      </Pressable>
    </View>
  );
}
