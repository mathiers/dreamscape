import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../theme/colors';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

export default function RootLayout() {

  useEffect(() => {
  if (Platform.OS === 'android') {
    NavigationBar.setVisibilityAsync('hidden')
      .catch(console.warn);
  }
}, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="dream/new"
          options={{ presentation: 'modal' }}
        />
      </Stack>
    </>
  );
}
