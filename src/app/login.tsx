// Login screen.
// Web version: components/Login/index.tsx

import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput } from 'react-native';

import { errorText } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { colors, ui } from '@/lib/theme';

export default function LoginScreen() {
  const { login, accountDeleted } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!username.trim() || !password) return setError('Enter your username and password.');
    setSubmitting(true);
    setError('');
    try {
      // On success the root layout swaps this screen for the tabs.
      await login(username.trim(), password);
    } catch (e) {
      setError(errorText(e));
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled">
      {/* Shown when the user lands here straight after deleting their account. */}
      {accountDeleted && <Text style={ui.text}>Your account was deleted.</Text>}
      <Text style={ui.title}>Welcome back</Text>
      <TextInput
        style={ui.input}
        value={username}
        onChangeText={setUsername}
        placeholder="Username"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="username"
      />
      <TextInput
        style={ui.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={colors.muted}
        secureTextEntry
        textContentType="password"
        onSubmitEditing={submit}
      />
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Pressable style={[ui.button, submitting && ui.disabled]} onPress={submit} disabled={submitting}>
        <Text style={ui.buttonText}>{submitting ? 'Logging in…' : 'Log in'}</Text>
      </Pressable>
      <Link href="/register" style={ui.link}>
        New here? Create an account
      </Link>
    </ScrollView>
  );
}
