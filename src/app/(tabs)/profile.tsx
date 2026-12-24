import { useTheme, type ThemeMode } from '../../theme/useTheme';
import type { ThemeColors } from '../../theme/colors';
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  UserRound,
  CloudUpload,
  CloudDownload,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import {
  signInWithGoogle,
  signOutFromGoogle,
  restoreGoogleSession,
} from '../../services/googleAuth';

type GoogleUser = {
  id: string;
  name: string | null;
  email: string;
  photo: string | null;
};

export default function ProfileScreen() {
  const { colors, mode, setMode } = useTheme();
  const styles = createStyles(colors);
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    restoreGoogleSession()
      .then((account) => {
        if (active && account) setUser(account);
      })
      .catch(() => {
        // Offline access remains available.
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSignIn() {
    setLoading(true);

    try {
      const account = await signInWithGoogle();
      if (account) setUser(account);
    } catch (error) {
      Alert.alert(
        'Sign-in unavailable',
        error instanceof Error
          ? error.message
          : 'Please check your internet connection.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);

    try {
      await signOutFromGoogle();
      setUser(null);
    } catch {
      Alert.alert('Sign-out failed', 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Your Profile</Text>
        <Text style={styles.subtitle}>
          Manage your account, privacy and dreams.
        </Text>

        <View style={styles.card}>
          <View style={styles.accountRow}>
            {user?.photo ? (
              <Image
                source={{ uri: user.photo }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatar}>
                <UserRound size={30} color={colors.primary} />
              </View>
            )}

            <View style={styles.accountDetails}>
              <Text style={styles.name}>
                {user?.name || 'Guest Dreamer'}
              </Text>
              <Text style={styles.muted}>
                {user?.email || 'Your personal dream space'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            disabled={loading}
            style={user ? styles.signOutButton : styles.googleButton}
            onPress={user ? handleSignOut : handleSignIn}
          >
            {loading ? (
              <ActivityIndicator color={user ? colors.text : '#202124'} />
            ) : (
              <>
                {user && <LogOut size={18} color={colors.text} />}
                <Text style={user ? styles.signOutText : styles.googleText}>
                  {user ? 'Sign out' : 'Continue with Google'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

                <Text style={styles.sectionTitle}>APPEARANCE</Text>

        <View style={styles.card}>
          {([
            { value: 'light', label: 'Light mode', description: 'Bright and clean' },
            { value: 'dark', label: 'Dark mode', description: 'Perfect for night-time journaling' },
            { value: 'system', label: 'System default', description: 'Follow your device settings' },
          ] as { value: ThemeMode; label: string; description: string }[]).map((option, index) => (
            <View key={option.value}>
              {index > 0 && <View style={styles.divider} />}
              <TouchableOpacity
                style={styles.menuRow}
                onPress={() => setMode(option.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: mode === option.value }}
              >
                <View style={styles.accountDetails}>
                  <Text style={styles.menuTitle}>{option.label}</Text>
                  <Text style={styles.muted}>{option.description}</Text>
                </View>
                <Text style={{
                  color: mode === option.value ? colors.primary : colors.muted,
                  fontSize: 22,
                }}>
                  {mode === option.value ? '●' : '○'}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
<Text style={styles.sectionTitle}>CLOUD STORAGE</Text>

        <View style={styles.card}>
          <View style={styles.menuRow}>
            <CloudUpload size={24} color={colors.primary} />
            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>Back up dreams</Text>
              <Text style={styles.muted}>Coming soon</Text>
            </View>
            <ChevronRight size={20} color={colors.muted} />
          </View>

          <View style={styles.divider} />

          <View style={styles.menuRow}>
            <CloudDownload size={24} color={colors.primary} />
            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>Restore dreams</Text>
              <Text style={styles.muted}>Coming soon</Text>
            </View>
            <ChevronRight size={20} color={colors.muted} />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.menuRow}>
            <ShieldCheck size={28} color={colors.success} />
            <View style={styles.accountDetails}>
              <Text style={styles.privacyTitle}>
                Offline-first storage
              </Text>
              <Text style={styles.muted}>
                Your dreams are stored on your device.
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>DREAMSCAPE</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 6,
    marginBottom: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 18,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountDetails: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },
  muted: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  googleButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleText: {
    color: '#202124',
    fontSize: 15,
    fontWeight: '600',
  },
  signOutButton: {
    backgroundColor: colors.border,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  signOutText: {
    color: colors.text,
    fontWeight: '600',
  },
  sectionTitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 18,
  },
  privacyTitle: {
    color: colors.success,
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
    letterSpacing: 3,
    marginTop: 12,
  },
});

