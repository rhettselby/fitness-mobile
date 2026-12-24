// Settings: account actions, opened from the Profile tab.

import { Link } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';

import { colors, ui } from '@/lib/theme';

export default function SettingsScreen() {
  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.content} contentInsetAdjustmentBehavior="automatic">
      <Link href="/delete-account" asChild>
        <Pressable style={ui.buttonOutline} accessibilityRole="button">
          <Text style={[ui.buttonOutlineText, { color: colors.danger }]}>Delete account</Text>
        </Pressable>
      </Link>
    </ScrollView>
  );
}
