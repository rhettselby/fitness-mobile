// Delete account: says what will be deleted, asks for the password, then deletes for good.

import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { errorText } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { colors, ui } from '@/lib/theme';

// Matches what the backend's delete-account view removes.
const DELETED = [
  'Your profile and login',
  'Your workouts and their photos',
  'Your comments and likes, and the ones on your workouts',
  'Your scores, leaderboard history and weekly insights',
  'Your Whoop, Oura and Strava connections',
];

export default function DeleteAccountScreen() {
  const { deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    setError('');
    try {
      // On success the root layout swaps this screen for login.
      await deleteAccount(password);
    } catch (e) {
      setError(errorText(e)); // e.g. "Incorrect password"
      setDeleting(false);
    }
  };

  // One last check, because this can't be undone.
  const confirm = () => {
    if (!password) return setError('Enter your password.');
    Alert.alert('Delete your account?', "This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  };

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <View style={ui.card}>
        <Text style={ui.heading}>This permanently deletes</Text>
        {DELETED.map((item) => (
          <Text key={item} style={ui.text}>
            • {item}
          </Text>
        ))}
        <Text style={ui.muted}>
          A group you own passes to its longest-standing member, or is deleted if you are the only one in it.
        </Text>
      </View>

      <Text style={ui.text}>Enter your password to confirm.</Text>
      <TextInput
        style={ui.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={colors.muted}
        secureTextEntry
        textContentType="password"
        editable={!deleting}
      />
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Pressable
        style={[ui.button, { backgroundColor: colors.danger }, deleting && ui.disabled]}
        onPress={confirm}
        disabled={deleting}>
        <Text style={ui.buttonText}>{deleting ? 'Deleting…' : 'Delete my account'}</Text>
      </Pressable>
    </ScrollView>
  );
}
