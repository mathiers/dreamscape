import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';
import { pbkdf2, Buffer } from 'react-native-quick-crypto';

import { AppState } from 'react-native';

const LOCK_KEY = 'dreamscape-app-lock';
const PIN_KEY = 'dreamscape-app-pin-v1';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

type PinRecord = {
  salt: string;
  hash: string;
  attempts: number;
  blockedUntil: number;
};

interface SecurityState {
  ready: boolean;
  initializationFailed: boolean;
  enabled: boolean;
  locked: boolean;
  pinConfigured: boolean;
  initialize: () => Promise<void>;
  setEnabled: (enabled: boolean) => Promise<boolean>;
  configurePin: (pin: string) => Promise<boolean>;
  unlockWithPin: (pin: string) => Promise<boolean>;
  lock: () => void;
  unlock: () => Promise<boolean>;
}

let authenticating = false;
let verifying = false;
let generation = 0;

function toHex(value: Uint8Array) {
  return Array.from(value)
    .map(n => n.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPin(pin: string, salt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    pbkdf2(
      Buffer.from(pin, 'utf8'),
      Buffer.from(salt, 'hex'),
      600000,
      32,
      'sha256',
      (error, derivedKey) => {
        if (error || !derivedKey) {
          reject(error ?? new Error('PIN verification failed.'));
          return;
        }

        resolve(derivedKey.toString('hex'));
      }
    );
  });
}

function matches(a: string, b: string) {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i++) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

async function readPin(): Promise<PinRecord | null> {
  const value = await SecureStore.getItemAsync(PIN_KEY);

  if (!value) return null;

  const record = JSON.parse(value) as PinRecord;

  if (
    !/^[a-f0-9]{32}$/.test(record.salt) ||
    !/^[a-f0-9]{64}$/.test(record.hash) ||
    !Number.isInteger(record.attempts) ||
    !Number.isFinite(record.blockedUntil)
  ) {
    throw new Error('PIN settings are unavailable.');
  }

  return record;
}

async function savePin(record: PinRecord) {
  await SecureStore.setItemAsync(
    PIN_KEY,
    JSON.stringify(record)
  );
}

async function authenticate(message = 'Unlock Dreamscape') {
  if (authenticating) return false;

  authenticating = true;

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: message,
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use device PIN',
      disableDeviceFallback: false,
      biometricsSecurityLevel: 'strong',
    });

    return result.success;
  } finally {
    authenticating = false;
  }
}

export const useSecurityStore = create<SecurityState>(
  (set, get) => ({
    ready: false,
    initializationFailed: false,
    enabled: false,
    locked: true,
    pinConfigured: false,

    initialize: async () => {
      try {
        const value = await SecureStore.getItemAsync(LOCK_KEY);
        const pin = await readPin();
        const enabled = value === 'true';

        set({
          ready: true,
          initializationFailed: false,
          enabled,
          locked: enabled,
          pinConfigured: !!pin,
        });
      } catch {
        set({
          ready: false,
          initializationFailed: true,
          locked: true,
        });
      }
    },

    setEnabled: async enabled => {
      if (!(await authenticate('Change security settings'))) {
        return false;
      }

      await SecureStore.setItemAsync(
        LOCK_KEY,
        String(enabled)
      );

      set({
        enabled,
        locked: enabled && AppState.currentState !== 'active',
      });

      return true;
    },

    configurePin: async pin => {
      if (!/^\d{6}$/.test(pin)) {
        throw new Error('Enter a six-digit PIN.');
      }

      if (/^(\d)\1{5}$/.test(pin) ||
          ['123456', '654321'].includes(pin)) {
        throw new Error('Choose a less predictable PIN.');
      }

      if (!get().enabled || get().locked) {
        throw new Error('Enable and unlock app security first.');
      }

      if (!(await authenticate('Confirm new Dreamscape PIN'))) {
        return false;
      }

      const salt = toHex(
        await Crypto.getRandomBytesAsync(16)
      );

      await savePin({
        salt,
        hash: await hashPin(pin, salt),
        attempts: 0,
        blockedUntil: 0,
      });

      set({ pinConfigured: true });
      return true;
    },

    unlockWithPin: async pin => {
      if (verifying || !/^\d{6}$/.test(pin)) return false;

      verifying = true;
      const authGeneration = generation;

      try {
        const record = await readPin();

        if (!record) return false;

        if (Date.now() < record.blockedUntil) {
          const minutes = Math.ceil(
            (record.blockedUntil - Date.now()) / 60000
          );

          throw new Error(
            `Too many attempts. Try again in ${minutes} minute(s).`
          );
        }

        const valid = matches(
          await hashPin(pin, record.salt),
          record.hash
        );

        if (valid) {
          await savePin({
            ...record,
            attempts: 0,
            blockedUntil: 0,
          });

          if (
            generation === authGeneration &&
            AppState.currentState === 'active'
          ) {
            set({ locked: false });
            return true;
          }

          return false;
        }

        const attempts = record.attempts + 1;

        await savePin({
          ...record,
          attempts: attempts >= MAX_ATTEMPTS ? 0 : attempts,
          blockedUntil: attempts >= MAX_ATTEMPTS
            ? Date.now() + LOCKOUT_MS
            : 0,
        });

        if (attempts >= MAX_ATTEMPTS) {
          throw new Error('Too many attempts. Try again in five minutes.');
        }

        return false;
      } finally {
        verifying = false;
      }
    },

    lock: () => {
      generation++;

      if (get().enabled) {
        set({ locked: true });
      }
    },

    unlock: async () => {
      const success = await authenticate();

      if (success && AppState.currentState === 'active') {
        set({ locked: false });
        return true;
      }

      return false;
    },
  })
);

