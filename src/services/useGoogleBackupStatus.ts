import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import {
  restoreGoogleSession,
  useGoogleAccountStore
} from './googleAuth';
import { getBackupOwner } from './backupAccount';
import { useAutoSyncStore } from './autoSync';

export function useGoogleBackupStatus() {
  const { user, status } = useGoogleAccountStore();
  const sync = useAutoSyncStore();

  const [metadata, setMetadata] = useState<{
    accountId: string;
    owner: string | null;
    timestamp: string | null;
  } | null>(null);

  useFocusEffect(useCallback(() => {
    void restoreGoogleSession().catch(() => {});
  }, []));

  useFocusEffect(useCallback(() => {
    let active = true;
    const accountId = user?.id;

    if (!accountId) {
      setMetadata(null);
      return;
    }

    Promise.all([
      getBackupOwner(),
      Storage.getItem(`dreamscape-backup-${accountId}`),
    ]).then(([owner, timestamp]) => {
      if (active) {
        setMetadata({ accountId, owner, timestamp });
      }
    }).catch(() => {
      if (active) setMetadata(null);
    });

    return () => {
      active = false;
    };
  }, [user?.id, sync.lastSuccess]));

  if (status === 'checking') {
    return { connected: false, text: 'Checking connection...' };
  }

  if (status === 'unavailable') {
    return { connected: false, text: 'Google status unavailable' };
  }

  if (!user) {
    return { connected: false, text: 'Not connected' };
  }

  const info = metadata?.accountId === user.id
    ? metadata
    : null;

  if (info?.owner && info.owner !== user.id) {
    return {
      connected: false,
      text: 'Backup paused - different Google account',
    };
  }

  if (!info) {
    return {
      connected: true,
      text: 'Google connected - checking backup',
    };
  }

  const timestamp = sync.lastSuccess?.accountId === user.id
    ? sync.lastSuccess.timestamp
    : info.timestamp;

  if (!info.owner) {
    return {
      connected: true,
      text: 'Google connected - confirm backup in Profile',
    };
  }

  return {
    connected: true,
    text: timestamp
      ? `Connected - last backup ${new Date(timestamp).toLocaleDateString()}`
      : sync.enabled
        ? `Connected - ${sync.status}`
        : 'Connected - manual backup available',
  };
}
