import { registerAccount, clearRegistration } from './registration';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { create } from 'zustand';

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

type GoogleUser = NonNullable<
  ReturnType<typeof GoogleSignin.getCurrentUser>
>['user'];

export const useGoogleAccountStore = create<{
  user: GoogleUser | null;
  status: 'checking' | 'connected' | 'disconnected' | 'unavailable';
}>(() => ({
  user: null,
  status: 'checking',
}));

let configured = false;
let queue: Promise<void> = Promise.resolve();

function serialize<T>(action: () => Promise<T>): Promise<T> {
  const result = queue.then(action);

  queue = result.then(
    () => undefined,
    () => undefined
  );

  return result;
}

async function setAccount(user: GoogleUser | null) {
  if (user) {
    await registerAccount(user.id);
  } else {
    await clearRegistration();
  }

  useGoogleAccountStore.setState({
    user,
    status: user ? 'connected' : 'disconnected',
  });
}

export function configureGoogleAuth() {
  if (configured) return;

  if (!webClientId) {
    throw new Error('Google Web client ID is missing.');
  }

  GoogleSignin.configure({
    webClientId,
    scopes: [
      'https://www.googleapis.com/auth/drive.file',
    ],
    offlineAccess: false,
  });

  configured = true;
}

export function signInWithGoogle() {
  return serialize(async () => {
    configureGoogleAuth();

    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    const response = await GoogleSignin.signIn();

    if (response.type === 'success') {
      await setAccount(response.data.user);
      return response.data.user;
    }

    return null;
  });
}

export function restoreGoogleSession() {
  return serialize(async () => {
    try {
      configureGoogleAuth();

      const cached = GoogleSignin.getCurrentUser()?.user;

      if (cached) {
        await setAccount(cached);
        return cached;
      }

      if (!GoogleSignin.hasPreviousSignIn()) {
        await setAccount(null);
        return null;
      }

      const response = await GoogleSignin.signInSilently();

      if (response.type === 'success') {
        await setAccount(response.data.user);
        return response.data.user;
      }

      await setAccount(null);
      return null;

    } catch (error) {
      useGoogleAccountStore.setState({
        status: 'unavailable',
      });

      throw error;
    }
  });
}

export function signOutFromGoogle() {
  return serialize(async () => {
    await GoogleSignin.signOut();
    await setAccount(null);
  });
}

export function getGoogleAccessToken() {
  return serialize(async () => {
    configureGoogleAuth();
    const tokens = await GoogleSignin.getTokens();
    return tokens.accessToken;
  });
}

