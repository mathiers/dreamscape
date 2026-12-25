import { Switch } from 'react-native';
import { useAutoSyncStore } from '../../services/autoSync';
import { bindBackupAccount } from '../../services/backupAccount';
import { useSecurityStore } from '../../security/securityStore';
import { router } from 'expo-router';
import Storage from 'expo-sqlite/kv-store';
import { backupDreams, restoreDreams } from '../../services/googleBackup';
import { useDreamStore } from '../../store/dreamStore';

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

  const lockEnabled = useSecurityStore(s => s.enabled);
  const setLockEnabled = useSecurityStore(s => s.setEnabled);
  const lockNow = useSecurityStore(s => s.lock);

  async function toggleAppLock() {
    try {
      const success = await setLockEnabled(!lockEnabled);

      if (!success) {
        Alert.alert(
          'Authentication required',
          'Configure device security and authenticate to change this setting.'
        );
      }
    } catch {
      Alert.alert(
        'Security settings unavailable',
        'Please try again.'
      );
    }
  }
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [cloudBusy, setCloudBusy] = useState<'backup' | 'restore' | null>(null);
  const [lastBackup, setLastBackup] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLastBackup(null);

    if (user) {
      Storage.getItem(`dreamscape-backup-${user.id}`)
        .then(value => {
          if (active) setLastBackup(value);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user?.id]);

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

  const sync = useAutoSyncStore();
  const [syncSaving, setSyncSaving] = useState(false);

  useEffect(() => {
    const last = sync.lastSuccess;

    if (last && user && last.accountId === user.id) {
      setLastBackup(last.timestamp);
    }
  }, [sync.lastSuccess, user?.id]);

  async function changeAutoSync(enabled: boolean) {
    setSyncSaving(true);

    try {
      if (enabled) {
        if (!user) {
          Alert.alert('Sign in first', 'Connect your Google account.');
          return;
        }

        await bindBackupAccount(user.id);
      }

      await sync.updatePreferences({ enabled });

    } catch (error) {
      Alert.alert(
        'Sync settings',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setSyncSaving(false);
    }
  }

  function toggleAutoSync(enabled: boolean) {
    if (!enabled) {
      void changeAutoSync(false);
      return;
    }

    if (!user) {
      Alert.alert('Sign in first', 'Connect your Google account.');
      return;
    }

    Alert.alert(
      'Enable automatic backup?',
      `Link this journal to ${user.email} for automatic Google Sheets backup. Confirm that this is your intended private backup account.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Enable', onPress: () => void changeAutoSync(true) },
      ]
    );
  }

  async function changeWifiOnly(wifiOnly: boolean) {
    setSyncSaving(true);

    try {
      await sync.updatePreferences({ wifiOnly });
    } catch {
      Alert.alert('Unable to save preferences', 'Please try again.');
    } finally {
      setSyncSaving(false);
    }
  }

  async function handleBackup() {
    if (loading || cloudBusy) return;

    if (!user) {
      Alert.alert('Google account required', 'Please sign in with Google first.');
      return;
    }

    setCloudBusy('backup');

    try {
      await bindBackupAccount(user.id);
      const result = await backupDreams();

      setLastBackup(result.timestamp);

      await Storage.setItem(
        `dreamscape-backup-${user.id}`,
        result.timestamp
      ).catch(() => {});

      await useDreamStore.getState().loadDreams();

      Alert.alert(
        'Backup successful',
        `${result.count} active dreams saved to Google Sheets.`
      );
    } catch (error) {
      Alert.alert(
        'Backup failed',
        error instanceof Error
          ? error.message
          : 'Please check your internet connection.'
      );
    } finally {
      setCloudBusy(null);
    }
  }

  function confirmBackup() {
    if (!user) {
      Alert.alert('Google account required', 'Please sign in with Google first.');
      return;
    }

    Alert.alert(
      'Back up dreams?',
      `Your local dream journal will be backed up to ${user.email}. Only continue if this is your intended backup account.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Back up', onPress: () => void handleBackup() },
      ]
    );
  }

  async function handleRestore() {
    if (loading || cloudBusy) return;

    if (!user) {
      Alert.alert('Google account required', 'Please sign in with Google first.');
      return;
    }

    setCloudBusy('restore');

    try {
      await bindBackupAccount(user.id);
      const result = await restoreDreams();

      await useDreamStore.getState().loadDreams();

      Alert.alert(
        'Restore complete',
        `${result.count} active cloud records processed. Your journal has been merged.`
      );
    } catch (error) {
      Alert.alert(
        'Restore failed',
        error instanceof Error
          ? error.message
          : 'Please check your internet connection.'
      );
    } finally {
      setCloudBusy(null);
    }
  }

  function confirmRestore() {
    if (!user) {
      Alert.alert('Google account required', 'Please sign in with Google first.');
      return;
    }

    Alert.alert(
      'Restore dreams?',
      `Restore from ${user.email}? Cloud records will be merged with your local journal. Newer records take priority.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Restore', onPress: () => void handleRestore() },
      ]
    );
  }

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
            disabled={loading || cloudBusy !== null}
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
                <Text style={styles.sectionTitle}>
          SECURITY &amp; PRIVACY
        </Text>

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={toggleAppLock}
          >
            <ShieldCheck
              size={24}
              color={colors.primary}
            />

            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>
                App lock
              </Text>
              <Text style={styles.muted}>
                Fingerprint or device credential
              </Text>
            </View>

            <Text style={{
              color: lockEnabled
                ? colors.success
                : colors.muted,
              fontWeight: '600',
            }}>
              {lockEnabled ? 'On' : 'Off'}
            </Text>
          </TouchableOpacity>

                    {lockEnabled && (
            <>
              <View style={styles.divider} />

              <TouchableOpacity
                style={styles.menuRow}
                onPress={() => router.push('/security-pin')}
              >
                <View style={styles.accountDetails}>
                  <Text style={styles.menuTitle}>
                    Set or change PIN
                  </Text>
                  <Text style={styles.muted}>
                    Your private six-digit Dreamscape PIN
                  </Text>
                </View>

                <ChevronRight
                  size={20}
                  color={colors.muted}
                />
              </TouchableOpacity>
            </>
          )}
{lockEnabled && (
            <>
              <View style={styles.divider} />

              <TouchableOpacity
                style={styles.menuRow}
                onPress={lockNow}
              >
                <View style={styles.accountDetails}>
                  <Text style={styles.menuTitle}>
                    Lock now
                  </Text>
                  <Text style={styles.muted}>
                    Immediately protect your journal
                  </Text>
                </View>

                <ChevronRight
                  size={20}
                  color={colors.muted}
                />
              </TouchableOpacity>
            </>
          )}

          <View style={styles.divider} />

          <Text style={styles.muted}>
            Screen capture protection is enabled.
          </Text>
        </View>

                <Text style={styles.sectionTitle}>
          AUTOMATIC SYNC
        </Text>

        <View style={styles.card}>
          <View style={styles.menuRow}>
            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>
                Automatic backup
              </Text>
              <Text style={styles.muted}>
                Keep your dreams backed up automatically
              </Text>
            </View>

            <Switch
              value={sync.enabled}
              disabled={!sync.ready || syncSaving || loading || !!cloudBusy}
              onValueChange={toggleAutoSync}
              trackColor={{
                false: colors.border,
                true: colors.primary,
              }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.menuRow}>
            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>
                Wi-Fi only
              </Text>
              <Text style={styles.muted}>
                Avoid using mobile data
              </Text>
            </View>

            <Switch
              value={sync.wifiOnly}
              disabled={!sync.enabled || syncSaving}
              onValueChange={value => void changeWifiOnly(value)}
              trackColor={{
                false: colors.border,
                true: colors.primary,
              }}
            />
          </View>

          <View style={styles.divider} />

          <Text style={styles.muted}>
            {sync.status}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>CLOUD STORAGE</Text>

        <View style={styles.card}>
          <TouchableOpacity
            style={styles.menuRow}
            disabled={loading || cloudBusy !== null}
            onPress={confirmBackup}
          >
            <CloudUpload size={24} color={colors.primary} />

            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>Back up dreams</Text>
              <Text style={styles.muted}>
                {cloudBusy === 'backup'
                  ? 'Backing up your journal...'
                  : 'Save your journal to Google Sheets'}
              </Text>
            </View>

            {cloudBusy === 'backup' ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <ChevronRight size={20} color={colors.muted} />
            )}
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuRow}
            disabled={loading || cloudBusy !== null}
            onPress={confirmRestore}
          >
            <CloudDownload size={24} color={colors.primary} />

            <View style={styles.accountDetails}>
              <Text style={styles.menuTitle}>Restore dreams</Text>
              <Text style={styles.muted}>
                {cloudBusy === 'restore'
                  ? 'Restoring your journal...'
                  : 'Recover dreams from Google Sheets'}
              </Text>
            </View>

            {cloudBusy === 'restore' ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <ChevronRight size={20} color={colors.muted} />
            )}
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.menuRow}>
            <ShieldCheck size={24} color={colors.success} />

            <View style={styles.accountDetails}>
              <Text style={styles.privacyTitle}>
                Google Drive backup
              </Text>
              <Text style={styles.muted}>
                {lastBackup
                  ? `Last backup: ${new Date(lastBackup).toLocaleString()}`
                  : 'Last backup: Not yet backed up'}
              </Text>
            </View>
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

        <Text style={{
          color: colors.muted,
          fontSize: 11,
          textAlign: 'center',
          marginTop: 10,
        }}>
          Developed by Mathias Moyo
        </Text>

        <TouchableOpacity
          onPress={() => router.push('/contact')}
          style={{
            alignSelf: 'center',
            padding: 12,
          }}
        >
          <Text style={{
            color: colors.primary,
            fontSize: 11,
            textAlign: 'center',
          }}>
            Email developer
          </Text>
        </TouchableOpacity>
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






