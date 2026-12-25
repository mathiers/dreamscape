import { create } from 'zustand';
import { AppState } from 'react-native';
import * as Network from 'expo-network';
import Storage from 'expo-sqlite/kv-store';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import { backupDreams } from './googleBackup';
import { getBackupOwner } from './backupAccount';
import {
  configureGoogleAuth,
  restoreGoogleSession
} from './googleAuth';

import { getPendingDreams } from '../database/dreamRepository';
import { useDreamStore } from '../store/dreamStore';
import { useSecurityStore } from '../security/securityStore';

const SETTINGS_KEY = 'dreamscape-auto-sync-v1';

type SyncPreferences = {
  enabled: boolean;
  wifiOnly: boolean;
};

type SyncState = SyncPreferences & {
  ready: boolean;
  status: string;
  lastSuccess: {
    accountId: string;
    timestamp: string;
  } | null;

  initialize: () => Promise<void>;
  updatePreferences: (
    preferences: Partial<SyncPreferences>
  ) => Promise<void>;
};

export const useAutoSyncStore = create<SyncState>((set, get) => ({
  enabled: false,
  wifiOnly: true,
  ready: false,
  status: 'Manual backup mode',
  lastSuccess: null,

  initialize: async () => {
    if (get().ready) return;

    try {
      const saved = await Storage.getItem(SETTINGS_KEY);

      const parsed = saved
        ? JSON.parse(saved)
        : {};

      set({
        enabled: parsed.enabled === true,
        wifiOnly: parsed.wifiOnly !== false,
        ready: true,
      });
    } catch {
      set({
        enabled: false,
        ready: true,
        status: 'Unable to load sync preferences',
      });
    }
  },

  updatePreferences: async preferences => {
    const next = {
      enabled: preferences.enabled ?? get().enabled,
      wifiOnly: preferences.wifiOnly ?? get().wifiOnly,
    };

    await Storage.setItem(
      SETTINGS_KEY,
      JSON.stringify(next)
    );

    set({
      ...next,
      status: next.enabled
        ? 'Waiting for sync'
        : 'Manual backup mode',
    });
  },
}));

let running = false;
let nextAttempt = 0;

function canSync() {
  const security = useSecurityStore.getState();
  const settings = useAutoSyncStore.getState();

  return (
    settings.ready &&
    settings.enabled &&
    security.ready &&
    (!security.enabled || !security.locked) &&
    AppState.currentState === 'active'
  );
}

async function syncPendingDreams() {
  if (running || !canSync() || Date.now() < nextAttempt) {
    return;
  }

  running = true;

  const setStatus = (status: string) =>
    useAutoSyncStore.setState({ status });

  try {
    const settings = useAutoSyncStore.getState();
    const network = await Network.getNetworkStateAsync();

    if (
      !network.isConnected ||
      network.isInternetReachable === false
    ) {
      setStatus('Offline - changes queued');
      return;
    }

    if (
      settings.wifiOnly &&
      network.type !== Network.NetworkStateType.WIFI
    ) {
      setStatus('Waiting for Wi-Fi');
      return;
    }

    const owner = await getBackupOwner();

    if (!owner) {
      setStatus('Backup account not configured');
      return;
    }

    const pending = await getPendingDreams();

    if (pending.length === 0) {
      setStatus('No pending local changes');
      return;
    }

    if (!canSync()) return;

    configureGoogleAuth();

    let account = GoogleSignin.getCurrentUser()?.user;

    if (!account && GoogleSignin.hasPreviousSignIn()) {
      account = (await restoreGoogleSession()) ?? undefined;
    }

    if (!account || account.id !== owner) {
      setStatus('Sync paused - linked account required');
      return;
    }

    if (!canSync()) return;

    const latestNetwork = await Network.getNetworkStateAsync();

    if (
      !latestNetwork.isConnected ||
      latestNetwork.isInternetReachable === false ||
      (
        useAutoSyncStore.getState().wifiOnly &&
        latestNetwork.type !== Network.NetworkStateType.WIFI
      )
    ) {
      setStatus('Waiting for permitted connection');
      return;
    }

    if (!canSync()) return;

    setStatus('Synchronising dreams...');

    const result = await backupDreams();

    await Storage.setItem(
      `dreamscape-backup-${owner}`,
      result.timestamp
    ).catch(() => {});

    useAutoSyncStore.setState({
      status: 'Backup successful',
      lastSuccess: {
        accountId: owner,
        timestamp: result.timestamp,
      },
    });

    await useDreamStore.getState().loadDreams();

    nextAttempt = 0;

  } catch {
    nextAttempt = Date.now() + 60000;

    setStatus('Sync unavailable - will retry');

  } finally {
    running = false;
  }
}

export function startAutomaticSync() {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function schedule() {
    if (stopped) return;

    if (timer) clearTimeout(timer);

    timer = setTimeout(() => {
      if (!stopped) {
        void syncPendingDreams();
      }
    }, 2000);
  }

  void useAutoSyncStore.getState()
    .initialize()
    .then(schedule);

  const network = Network.addNetworkStateListener(schedule);

  const appState = AppState.addEventListener(
    'change',
    state => {
      if (state === 'active') schedule();
    }
  );

  const unsubscribeDreams = useDreamStore.subscribe(
    (state, previous) => {
      if (state.dreams !== previous.dreams) schedule();
    }
  );

  const unsubscribeSettings = useAutoSyncStore.subscribe(
    (state, previous) => {
      if (
        state.enabled !== previous.enabled ||
        state.wifiOnly !== previous.wifiOnly
      ) {
        schedule();
      }
    }
  );

  const interval = setInterval(schedule, 45000);

  return () => {
    stopped = true;

    if (timer) clearTimeout(timer);

    clearInterval(interval);
    network.remove();
    appState.remove();
    unsubscribeDreams();
    unsubscribeSettings();
  };
}
