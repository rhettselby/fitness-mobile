// Profile tab: profile details, workout calendar and weekly insight.
// Web version: components/ProfilePage/index.tsx

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { errorText } from '@/api/client';
import { editProfile, getProfile } from '@/api/profile';
import { WeeklyInsightCard } from '@/components/profile/WeeklyInsightCard';
import { WorkoutCalendar } from '@/components/profile/WorkoutCalendar';
import { useAuth } from '@/context/AuthContext';
import { colors, ui } from '@/lib/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, isRefetching, refetch } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  });

  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');

  const startEditing = () => {
    setBio(data?.profile.bio ?? '');
    setLocation(data?.profile.location ?? '');
    setEditing(true);
  };

  const save = useMutation({
    // The birthday is sent back unchanged: leaving it out would clear it.
    mutationFn: () => editProfile({ bio, location, birthday: data?.profile.birthday ?? null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setEditing(false);
    },
  });

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}>
      <Text style={ui.title}>{user?.username}</Text>

      {isLoading && <ActivityIndicator />}
      {isError && <Text style={ui.error}>{errorText(error)}</Text>}

      {data && !editing && (
        <View style={ui.card}>
          <Text style={ui.text}>{data.profile.bio || 'No bio yet.'}</Text>
          {!!data.profile.location && <Text style={ui.muted}>📍 {data.profile.location}</Text>}
          {!!data.profile.birthday && <Text style={ui.muted}>🎂 {data.profile.birthday}</Text>}
          <Text style={ui.muted}>{data.workouts.length} workouts logged</Text>
          <Pressable accessibilityRole="button" onPress={startEditing}>
            <Text style={ui.link}>Edit profile</Text>
          </Pressable>
        </View>
      )}

      {data && editing && (
        <View style={ui.card}>
          <TextInput
            style={ui.input}
            value={bio}
            onChangeText={setBio}
            placeholder="Bio"
            placeholderTextColor={colors.muted}
            multiline
          />
          <TextInput
            style={ui.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Location"
            placeholderTextColor={colors.muted}
          />
          {save.isError && <Text style={ui.error}>{errorText(save.error)}</Text>}
          <View style={ui.row}>
            <Pressable
              style={[ui.button, save.isPending && ui.disabled]}
              onPress={() => save.mutate()}
              disabled={save.isPending}>
              <Text style={ui.buttonText}>{save.isPending ? 'Saving…' : 'Save'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setEditing(false)}>
              <Text style={ui.link}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}

      <WeeklyInsightCard />
      {data && <WorkoutCalendar workouts={data.workouts} />}

      <Link href="/connections" asChild>
        <Pressable style={ui.buttonOutline} accessibilityRole="button">
          <Text style={ui.buttonOutlineText}>Connect Whoop, Oura or Strava</Text>
        </Pressable>
      </Link>
      <Link href="/settings" asChild>
        <Pressable style={ui.buttonOutline} accessibilityRole="button">
          <Text style={ui.buttonOutlineText}>Settings</Text>
        </Pressable>
      </Link>
      <Pressable style={ui.buttonOutline} accessibilityRole="button" onPress={logout}>
        <Text style={[ui.buttonOutlineText, { color: colors.danger }]}>Log out</Text>
      </Pressable>
    </ScrollView>
  );
}
