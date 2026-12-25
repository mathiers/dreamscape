import { startAutomaticSync } from '../services/autoSync';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../theme/useTheme';
import { useEffect } from 'react';
import { Platform, AppState } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { useSecurityStore } from '../security/securityStore';

export default function RootLayout() {
  const { colors, isDark } = useTheme();

  const ready = useSecurityStore(s => s.ready);
  const locked = useSecurityStore(s => s.locked);
  const enabled = useSecurityStore(s => s.enabled);

  const accessible = ready && (!enabled || !locked);

  useEffect(() => {
    if (!accessible) return;

    return startAutomaticSync();
  }, [accessible]);

  usePreventScreenCapture('dreamscape-privacy');

  useEffect(() => {
    void useSecurityStore.getState().initialize();

    if (Platform.OS === 'android') {
      NavigationBar.setVisibilityAsync('hidden')
        .catch(console.warn);
    }

    const subscription = AppState.addEventListener(
      'change',
      state => {
        if (state === 'background') {
          useSecurityStore.getState().lock();
        }
      }
    );

    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Stack screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}>
        <Stack.Protected guard={accessible}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="dream/new"
            options={{ presentation: 'modal' }}
          />
          <Stack.Screen name="dream/[id]" />
          <Stack.Screen name="contact" />
          <Stack.Screen name="security-pin" />
        </Stack.Protected>

        <Stack.Protected guard={!accessible}>
          <Stack.Screen name="lock"
            options={{
              gestureEnabled: false,
              animation: 'none',
            }}
          />
        </Stack.Protected>
      </Stack>
    </>
  );
}

