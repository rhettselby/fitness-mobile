// Groups tab: view, join and create groups.
// Web version: components/Groups/groups.tsx

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { errorText } from '@/api/client';
import { createGroup, getGroups, joinGroup } from '@/api/groups';
import { colors, ui } from '@/lib/theme';

export default function GroupsScreen() {
  const queryClient = useQueryClient();
  const groups = useQuery({ queryKey: ['groups'], queryFn: getGroups });
  const [joinId, setJoinId] = useState('');
  const [name, setName] = useState('');
  const [motto, setMotto] = useState('');

  const reload = () => queryClient.invalidateQueries({ queryKey: ['groups'] });

  const join = useMutation({
    mutationFn: () => joinGroup(Number(joinId)),
    onSuccess: () => {
      setJoinId('');
      reload();
    },
  });

  const create = useMutation({
    mutationFn: () => createGroup(name.trim(), motto.trim()),
    onSuccess: () => {
      setName('');
      setMotto('');
      reload();
    },
  });

  const canJoin = Number(joinId) > 0 && !join.isPending;
  const canCreate = !!name.trim() && !create.isPending;

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      refreshControl={<RefreshControl refreshing={groups.isRefetching} onRefresh={() => void groups.refetch()} />}>
      <Text style={ui.title}>Groups</Text>

      {groups.isLoading && <ActivityIndicator />}
      {groups.isError && <Text style={ui.error}>{errorText(groups.error)}</Text>}
      {groups.data?.length === 0 && <Text style={ui.muted}>You are not in any groups yet.</Text>}
      {groups.data?.map((group) => (
        <Link
          key={group.id}
          href={{ pathname: '/groups/[id]', params: { id: group.id, name: group.name } }}
          asChild>
          <Pressable style={ui.card} accessibilityRole="button">
            <Text style={ui.heading}>{group.name}</Text>
            {!!group.motto && <Text style={ui.text}>{group.motto}</Text>}
            {/* Friends join with this ID. */}
            <Text style={ui.muted}>Group ID {group.id}</Text>
          </Pressable>
        </Link>
      ))}

      <View style={ui.card}>
        <Text style={ui.heading}>Join a group</Text>
        <View style={ui.row}>
          <TextInput
            style={[ui.input, { flex: 1 }]}
            value={joinId}
            onChangeText={setJoinId}
            placeholder="Group ID"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
          />
          <Pressable
            style={[ui.button, !canJoin && ui.disabled]}
            onPress={() => join.mutate()}
            disabled={!canJoin}>
            <Text style={ui.buttonText}>Join</Text>
          </Pressable>
        </View>
        {join.isError && <Text style={ui.error}>{errorText(join.error)}</Text>}
      </View>

      <View style={ui.card}>
        <Text style={ui.heading}>Create a group</Text>
        <TextInput
          style={ui.input}
          value={name}
          onChangeText={setName}
          placeholder="Name"
          placeholderTextColor={colors.muted}
        />
        <TextInput
          style={ui.input}
          value={motto}
          onChangeText={setMotto}
          placeholder="Motto (optional)"
          placeholderTextColor={colors.muted}
        />
        {create.isError && <Text style={ui.error}>{errorText(create.error)}</Text>}
        <Pressable
          style={[ui.button, !canCreate && ui.disabled]}
          onPress={() => create.mutate()}
          disabled={!canCreate}>
          <Text style={ui.buttonText}>{create.isPending ? 'Creating…' : 'Create group'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
