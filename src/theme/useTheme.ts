import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Storage from 'expo-sqlite/kv-store';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from './colors';

export type ThemeMode = 'light' | 'dark' | 'system';

type ThemeState = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'dark',
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'dreamscape-appearance',
      storage: createJSONStorage(() => Storage),
    }
  )
);

export function useTheme() {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const systemScheme = useColorScheme();

  const isDark =
    mode === 'system'
      ? systemScheme !== 'light'
      : mode === 'dark';

  return {
    mode,
    setMode,
    isDark,
    colors: isDark ? darkColors : lightColors,
  };
}
