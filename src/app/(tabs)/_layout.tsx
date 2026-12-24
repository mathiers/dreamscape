import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Home, BookOpen, BarChart3, CalendarDays, User
} from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 12);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelPosition: 'below-icon',
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64 + bottomPadding,
          paddingTop: 8,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 4,
          lineHeight: 15,
        },
      }}
    >
      <Tabs.Screen name="index" options={{
        title: 'Home',
        tabBarIcon: ({ color }) =>
          <Home color={color} size={24} />
      }} />
      <Tabs.Screen name="journal" options={{
        title: 'Journal',
        tabBarIcon: ({ color }) =>
          <BookOpen color={color} size={24} />
      }} />
      <Tabs.Screen name="insights" options={{
        title: 'Insights',
        tabBarIcon: ({ color }) =>
          <BarChart3 color={color} size={24} />
      }} />
      <Tabs.Screen name="calendar" options={{
        title: 'Calendar',
        tabBarIcon: ({ color }) =>
          <CalendarDays color={color} size={24} />
      }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profile',
        tabBarIcon: ({ color }) =>
          <User color={color} size={24} />
      }} />
    </Tabs>
  );
}

