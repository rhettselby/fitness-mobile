// Sign-up screen.
// Web version: components/ContactUs/index.tsx

import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput } from 'react-native';

import { errorText } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { colors, ui } from '@/lib/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!username.trim() || !password) return setError('Choose a username and a password.');
    setSubmitting(true);
    setError('');
    try {
      // On success the root layout swaps this screen for the tabs.
      await register(username.trim(), password, email.trim());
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
      <Text style={ui.title}>Create an account</Text>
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
        value={email}
        onChangeText={setEmail}
        placeholder="Email (optional)"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextInput
        style={ui.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={colors.muted}
        secureTextEntry
        textContentType="newPassword"
        onSubmitEditing={submit}
      />
      {!!error && <Text style={ui.error}>{error}</Text>}
      <Pressable style={[ui.button, submitting && ui.disabled]} onPress={submit} disabled={submitting}>
        <Text style={ui.buttonText}>{submitting ? 'Creating account…' : 'Sign up'}</Text>
      </Pressable>
      <Link href="/login" dismissTo style={ui.link}>
        Already have an account? Log in
      </Link>
    </ScrollView>
  );
}
