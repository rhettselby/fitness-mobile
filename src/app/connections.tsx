// Connect, sync and disconnect Whoop, Oura and Strava.
// Web version: components/WearablesSettings/WearablesSettings.tsx

import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { errorText } from '@/api/client';
import { disconnectWearable, getConnectUrl, getWearableStatus, syncWearable } from '@/api/wearables';
import { colors, ui } from '@/lib/theme';
import type { WearableProvider } from '@/types';

const PROVIDERS: { key: WearableProvider; name: string }[] = [
  { key: 'whoop', name: 'Whoop' },
  { key: 'oura', name: 'Oura' },
  { key: 'strava', name: 'Strava' },
];

export default function ConnectionsScreen() {
  const status = useQuery({ queryKey: ['wearables'], queryFn: getWearableStatus });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  // Runs one connect, sync or disconnect, shows what it reports, then reloads the status.
  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setMessage('');
    try {
      setMessage(await action());
    } catch (e) {
      setMessage(errorText(e));
    } finally {
      setBusy(false);
      status.refetch();
    }
  };

  // Connecting finishes in the browser, on the provider's own login page.
  const connect = (provider: WearableProvider) =>
    run(async () => {
      await Linking.openURL(await getConnectUrl(provider));
      return 'Finish connecting in your browser, then pull down to refresh.';
    });

  const sync = (provider: WearableProvider, name: string) =>
    run(async () => `Synced ${await syncWearable(provider)} workouts from ${name}.`);

  const disconnect = (provider: WearableProvider) =>
    run(async () => (await disconnectWearable(provider)).message);

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={ui.content}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={status.isRefetching} onRefresh={() => void status.refetch()} />}>
      {status.isLoading && <ActivityIndicator />}
      {status.isError && <Text style={ui.error}>{errorText(status.error)}</Text>}
      {!!message && <Text style={ui.text}>{message}</Text>}

      {status.data &&
        PROVIDERS.map(({ key, name }) => {
          const connected = status.data[key];
          const needsReconnect = status.data.needs_reconnect.includes(key);
          return (
            <View key={key} style={ui.card}>
              <Text style={ui.heading}>{name}</Text>
              <Text style={[ui.muted, connected && { color: colors.success }]}>
                {connected ? 'Connected' : needsReconnect ? 'Needs reconnecting' : 'Not connected'}
              </Text>
              <View style={[ui.row, busy && ui.disabled]}>
                {connected ? (
                  <>
                    <Pressable style={ui.buttonOutline} onPress={() => sync(key, name)} disabled={busy}>
                      <Text style={ui.buttonOutlineText}>Sync now</Text>
                    </Pressable>
                    <Pressable style={ui.buttonOutline} onPress={() => disconnect(key)} disabled={busy}>
                      <Text style={[ui.buttonOutlineText, { color: colors.danger }]}>Disconnect</Text>
                    </Pressable>
                  </>
                ) : (
                  <Pressable style={ui.buttonOutline} onPress={() => connect(key)} disabled={busy}>
                    <Text style={ui.buttonOutlineText}>{needsReconnect ? 'Reconnect' : 'Connect'}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
    </ScrollView>
  );
}
