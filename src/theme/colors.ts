export const darkColors = {
  background: '#030B17',
  surface: '#081827',
  card: '#0C2033',
  primary: '#00D9E8',
  secondary: '#14B8A6',
  accent: '#8B5CF6',
  text: '#F1F5F9',
  muted: '#94A3B8',
  border: '#1E3A50',
  success: '#22C55E',
  white: '#FFFFFF',
  onPrimary: '#030B17',
};

export const lightColors: typeof darkColors = {
  background: '#F1F6FA',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  primary: '#007C91',
  secondary: '#0D9488',
  accent: '#7C3AED',
  text: '#102437',
  muted: '#526579',
  border: '#D5E2EB',
  success: '#15803D',
  white: '#FFFFFF',
  onPrimary: '#FFFFFF',
};

export const colors = darkColors;
export type ThemeColors = typeof darkColors;
