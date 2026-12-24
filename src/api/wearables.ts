// Connection status, connect, sync and disconnect.
// Backend: /api/wearables/

import type { WearableProvider } from '@/types';

import { api } from './client';

export type WearableStatus = Record<WearableProvider, boolean> & {
  // Providers whose link broke and must go through the connect flow again.
  needs_reconnect: WearableProvider[];
  connections: { provider: WearableProvider; connected_at: string; last_sync: string | null }[];
};

export const getWearableStatus = () => api<WearableStatus>('/api/wearables/status/');

// The provider's OAuth page to open in the browser. Oura's URL arrives with a
// raw space in its scope list, which iOS refuses to open unless it is encoded.
export const getConnectUrl = async (provider: WearableProvider) =>
  (await api<{ auth_url: string }>(`/api/wearables/${provider}/connect/`)).auth_url.replace(/ /g, '%20');

// Imports recent workouts and returns how many were added.
export const syncWearable = async (provider: WearableProvider) =>
  (await api<{ workouts_added: number }>(`/api/wearables/${provider}/sync/`, { method: 'POST' }))
    .workouts_added;

export const disconnectWearable = (provider: WearableProvider) =>
  api<{ message: string }>(`/api/wearables/${provider}/disconnect/`, { method: 'POST' });
