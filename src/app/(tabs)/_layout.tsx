import { Tabs } from 'expo-router';
import {
  Home, BookOpen, BarChart3, CalendarDays, User
} from 'lucide-react-native';
import { colors } from '../../theme/colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen name="index" options={{
        title: 'Home',
        tabBarIcon: ({ color, size }) =>
          <Home color={color} size={size} />
      }} />
      <Tabs.Screen name="journal" options={{
        title: 'Journal',
        tabBarIcon: ({ color, size }) =>
          <BookOpen color={color} size={size} />
      }} />
      <Tabs.Screen name="insights" options={{
        title: 'Insights',
        tabBarIcon: ({ color, size }) =>
          <BarChart3 color={color} size={size} />
      }} />
      <Tabs.Screen name="calendar" options={{
        title: 'Calendar',
        tabBarIcon: ({ color, size }) =>
          <CalendarDays color={color} size={size} />
      }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profile',
        tabBarIcon: ({ color, size }) =>
          <User color={color} size={size} />
      }} />
    </Tabs>
  );
}
