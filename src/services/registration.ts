import * as SecureStore from 'expo-secure-store';

const REGISTRATION_KEY = 'dreamscape-registered-account-v1';

export async function getRegisteredAccountId() {
  return SecureStore.getItemAsync(REGISTRATION_KEY);
}

export async function registerAccount(accountId: string) {
  if (!accountId) {
    throw new Error('Invalid Google account.');
  }

  await SecureStore.setItemAsync(
    REGISTRATION_KEY,
    accountId
  );
}

export async function clearRegistration() {
  await SecureStore.deleteItemAsync(REGISTRATION_KEY);
}
