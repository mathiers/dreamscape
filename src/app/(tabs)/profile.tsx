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
                <UserRound size={30} color="#00D9E8" />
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
              <ActivityIndicator color={user ? '#F1F5F9' : '#202124'} />
            ) : (
              <>
                {user && <LogOut size={18} color="#F1F5F9" />}
                <Text style={user ? styles.signOutText : styles.googleText}>
                  {user ? 'Sign out' : 'Continue with Google'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>CLOUD STORAGE</Text>

        <View style={styles.card}>
          <View style={styles.menuRow}>
            <CloudUpload size={24} color="#00D9E8" />
            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>Back up dreams</Text>
              <Text style={styles.muted}>Coming soon</Text>
            </View>
            <ChevronRight size={20} color="#94A3B8" />
          </View>

          <View style={styles.divider} />

          <View style={styles.menuRow}>
            <CloudDownload size={24} color="#00D9E8" />
            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>Restore dreams</Text>
              <Text style={styles.muted}>Coming soon</Text>
            </View>
            <ChevronRight size={20} color="#94A3B8" />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.menuRow}>
            <ShieldCheck size={28} color="#22C55E" />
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#030B17',
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    color: '#F1F5F9',
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#0C2033',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E3A50',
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
    backgroundColor: '#1E3A50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountDetails: {
    flex: 1,
  },
  name: {
    color: '#F1F5F9',
    fontSize: 19,
    fontWeight: '700',
  },
  muted: {
    color: '#94A3B8',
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
    backgroundColor: '#1E3A50',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  signOutText: {
    color: '#F1F5F9',
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#94A3B8',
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
    color: '#F1F5F9',
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#1E3A50',
    marginVertical: 18,
  },
  privacyTitle: {
    color: '#22C55E',
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    letterSpacing: 3,
    marginTop: 12,
  },
});
