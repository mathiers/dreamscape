import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as SecureStore from 'expo-secure-store';
import Storage from 'expo-sqlite/kv-store';
import {
  configureGoogleAuth,
  getGoogleAccessToken
} from './googleAuth';

const OWNER_KEY = 'dreamscape-backup-owner-v1';

let binding = false;

export async function getBackupOwner() {
  return SecureStore.getItemAsync(OWNER_KEY);
}

export async function bindBackupAccount(expectedId: string) {
  if (binding) {
    throw new Error('Account verification is already running.');
  }

  binding = true;

  try {
    configureGoogleAuth();

    const current = GoogleSignin.getCurrentUser()?.user.id;

    if (!current || current !== expectedId) {
      throw new Error('Please sign in to your intended Google account.');
    }

    const owner = await getBackupOwner();

    if (owner && owner !== current) {
      throw new Error(
        'This journal is linked to a different Google backup account.'
      );
    }

    if (!owner) {
      const keys = await Storage.getAllKeys();

      if (keys.some(key =>
        key.startsWith('dreamscape-backup-') &&
        key !== `dreamscape-backup-${current}`
      )) {
        throw new Error(
          'Existing backup history belongs to another account.'
        );
      }

      if (GoogleSignin.getCurrentUser()?.user.id !== current) {
        throw new Error('Google account changed. Please try again.');
      }

      await SecureStore.setItemAsync(OWNER_KEY, current);
    }
  } finally {
    binding = false;
  }
}

export async function getAuthorizedBackupSession() {
  configureGoogleAuth();

  const owner = await getBackupOwner();
  const current = GoogleSignin.getCurrentUser()?.user.id;

  if (!owner || !current || owner !== current) {
    throw new Error(
      'Sign in to the Google account linked to this journal.'
    );
  }

  const token = await getGoogleAccessToken();

  if (!token || GoogleSignin.getCurrentUser()?.user.id !== owner) {
    throw new Error('Google account verification failed.');
  }

  return { token, accountId: owner };
}
