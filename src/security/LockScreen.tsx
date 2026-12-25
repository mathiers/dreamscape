import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fingerprint, MoonStar } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';
import { useSecurityStore } from './securityStore';

export default function LockScreen() {
  const { colors: c } = useTheme();
  const {
    ready, initializationFailed, initialize,
    pinConfigured, unlock, unlockWithPin
  } = useSecurityStore();

  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function authenticate(usePin: boolean) {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      const success = usePin
        ? await unlockWithPin(pin)
        : await unlock();

      if (!success) {
        setError(
          usePin
            ? 'Incorrect PIN or authentication interrupted.'
            : 'Authentication unsuccessful.'
        );
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to authenticate.'
      );
    } finally {
      setPin('');
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={[
      s.container, { backgroundColor: c.background }
    ]}>
      <MoonStar size={48} color={c.primary} />

      <Text style={[s.title, { color: c.text }]}>
        Dreamscape
      </Text>

      <Text style={[s.subtitle, { color: c.muted }]}>
        Your private dream journal
      </Text>

      {!ready ? (
        initializationFailed ? (
          <>
            <Text style={s.error}>
              Security settings could not be loaded.
            </Text>

            <TouchableOpacity
              style={[s.button, { backgroundColor: c.primary }]}
              onPress={() => void initialize()}
            >
              <Text style={{ color: c.onPrimary }}>
                Try again
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <ActivityIndicator color={c.primary} />
        )
      ) : (
        <>
          <Fingerprint size={85} color={c.primary} />

          <Text style={[s.heading, { color: c.text }]}>
            Journal locked
          </Text>

          {pinConfigured && (
            <>
              <TextInput
                value={pin}
                onChangeText={value =>
                  setPin(value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="Six-digit PIN"
                placeholderTextColor={c.muted}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={6}
                editable={!busy}
                style={[
                  s.pinInput,
                  {
                    color: c.text,
                    borderColor: c.border,
                    backgroundColor: c.card,
                  }
                ]}
              />

              <TouchableOpacity
                disabled={busy || pin.length !== 6}
                onPress={() => void authenticate(true)}
                style={[
                  s.button,
                  {
                    backgroundColor: c.primary,
                    opacity: pin.length === 6 ? 1 : 0.5,
                  }
                ]}
              >
                <Text style={[
                  s.buttonText, { color: c.onPrimary }
                ]}>
                  Unlock with PIN
                </Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            disabled={busy}
            onPress={() => void authenticate(false)}
            style={[s.button, {
              backgroundColor: pinConfigured
                ? c.card : c.primary
            }]}
          >
            <Text style={[
              s.buttonText,
              { color: pinConfigured ? c.primary : c.onPrimary }
            ]}>
              Use fingerprint or device PIN
            </Text>
          </TouchableOpacity>

          {busy && <ActivityIndicator color={c.primary} />}

          {!!error && <Text style={s.error}>{error}</Text>}
        </>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    gap: 20,
  },
  title: { fontSize: 32, fontWeight: '800' },
  subtitle: { fontSize: 14, textAlign: 'center' },
  heading: { fontSize: 24, fontWeight: '700' },
  pinInput: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 15,
    padding: 17,
    fontSize: 20,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
  },
  buttonText: { fontWeight: '700', fontSize: 15 },
  error: { color: '#EF4444', textAlign: 'center' },
});
