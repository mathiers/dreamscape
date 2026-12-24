import {
  GoogleSignin,

} from '@react-native-google-signin/google-signin';

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export function configureGoogleAuth() {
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
}

export async function signInWithGoogle() {
  configureGoogleAuth();

  await GoogleSignin.hasPlayServices({
    showPlayServicesUpdateDialog: true,
  });

  const response = await GoogleSignin.signIn();

  if (response.type === 'success') {
    return response.data.user;
  }

  return null;
}

export async function restoreGoogleSession() {
  configureGoogleAuth();

  const response = await GoogleSignin.signInSilently();

  if (response.type === 'success') {
    return response.data.user;
  }

  return null;
}

export async function signOutFromGoogle() {
  await GoogleSignin.signOut();
}

export async function getGoogleAccessToken() {
  const tokens = await GoogleSignin.getTokens();
  return tokens.accessToken;
}

