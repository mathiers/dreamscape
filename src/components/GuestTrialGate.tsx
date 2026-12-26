import { useEffect, useState, type ReactNode } from 'react';
import {
  View, Text, Pressable, StyleSheet,
  ActivityIndicator, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MoonStar, ShieldCheck } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';
import { getDreamAllowance } from '../database/dreamRepository';
import {
  signInWithGoogle,
  restoreGoogleSession
} from '../services/googleAuth';

type Allowance = Awaited<
  ReturnType<typeof getDreamAllowance>
>;

type Props = {
  children: (remaining: number | null) => ReactNode;
};

export default function GuestTrialGate({ children }: Props) {
  const router = useRouter();
  const { colors: c } = useTheme();

  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setError('');

    try {
      let result = await getDreamAllowance();

      if (!result.registered && result.remaining === 0) {
        await restoreGoogleSession().catch(() => {});
        result = await getDreamAllowance();
      }

      setAllowance(result);

    } catch {
      setError('Unable to check your guest allowance.');
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function register() {
    if (busy) return;

    setBusy(true);

    try {
      const account = await signInWithGoogle();

      if (account) {
        await load();
      }
    } catch {
      Alert.alert(
        'Registration unavailable',
        'Please check your internet connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  if (allowance &&
      (allowance.registered || (allowance.remaining ?? 0) > 0)) {
    return <>{children(allowance.remaining)}</>;
  }

  return (
    <SafeAreaView style={[
      s.container,
      { backgroundColor: c.background }
    ]}>

      <MoonStar color={c.primary} size={65} />

      <Text style={[s.brand, { color: c.text }]}>
        Dreamscape
      </Text>

      {!allowance ? (
        error ? (
          <>
            <Text style={{ color: c.muted }}>{error}</Text>
            <Pressable onPress={() => void load()}>
              <Text style={{ color: c.primary }}>Try again</Text>
            </Pressable>
          </>
        ) : (
          <ActivityIndicator color={c.primary} />
        )
      ) : (
        <>
          <View style={[
            s.badge,
            { backgroundColor: c.primary + '20' }
          ]}>
            <Text style={{ color: c.primary, fontWeight: '700' }}>
              YOUR JOURNAL IS GROWING
            </Text>
          </View>

          <Text style={[s.heading, { color: c.text }]}>
            Make Dreamscape yours
          </Text>

          <Text style={[s.description, { color: c.muted }]}>
            Sign in to keep building your dream journal and take your memories with you wherever life takes you.
          </Text>

          <View style={[s.features, {
            backgroundColor: c.card,
            borderColor: c.border
          }]}>
            {[
              'Unlimited dream recording',
              'Optional Google Sheets backup',
              'Continue journaling offline',
              'Keep your existing dream records'
            ].map(feature => (
              <View key={feature} style={s.feature}>
                <ShieldCheck color={c.success} size={19} />
                <Text style={{ color: c.text, flex: 1 }}>
                  {feature}
                </Text>
              </View>
            ))}
          </View>

          <Pressable
            disabled={busy}
            onPress={() => void register()}
            style={s.google}
          >
            {busy ? (
              <ActivityIndicator color="#202124" />
            ) : (
              <Text style={s.googleText}>
                Continue with Google
              </Text>
            )}
          </Pressable>

          <Text style={[s.description, { color: c.muted }]}>
            No subscription required. Your dreams remain yours.
          </Text>
        </>
      )}

      <Pressable onPress={() => router.back()}>
        <Text style={{ color: c.primary, padding: 14 }}>
          Not now
        </Text>
      </Pressable>

    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
    gap: 18,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
  },
  features: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    gap: 16,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  google: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 17,
    width: '100%',
    alignItems: 'center',
  },
  googleText: {
    color: '#202124',
    fontWeight: '700',
    fontSize: 16,
  },
});

