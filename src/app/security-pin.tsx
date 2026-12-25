import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme/useTheme';
import { useSecurityStore } from '../security/securityStore';
import { ArrowLeft, LockKeyhole } from 'lucide-react-native';

export default function PinSettings() {
  const router = useRouter();
  const { colors: c } = useTheme();
  const configurePin = useSecurityStore(s => s.configurePin);

  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (busy) return;

    if (pin !== confirm || pin.length !== 6) {
      Alert.alert('PIN mismatch', 'Enter the same six-digit PIN twice.');
      return;
    }

    setBusy(true);

    try {
      if (await configurePin(pin)) {
        Alert.alert('PIN saved', 'Your Dreamscape PIN is ready.');
        if (router.canGoBack()) router.back();
      }
    } catch (error) {
      Alert.alert(
        'Unable to save PIN',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = [
    s.input,
    {
      color: c.text,
      backgroundColor: c.card,
      borderColor: c.border,
    }
  ];

  return (
    <SafeAreaView style={[
      s.container, { backgroundColor: c.background }
    ]}>
      <TouchableOpacity onPress={() => router.back()}>
        <ArrowLeft color={c.primary} size={26} />
      </TouchableOpacity>

      <LockKeyhole color={c.primary} size={48} />

      <Text style={[s.heading, { color: c.text }]}>
        Dreamscape PIN
      </Text>

      <Text style={{ color: c.muted }}>
        Choose a private six-digit PIN for your journal.
      </Text>

      <TextInput
        value={pin}
        onChangeText={v => setPin(v.replace(/\D/g, '').slice(0, 6))}
        placeholder="Enter PIN"
        placeholderTextColor={c.muted}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
        style={inputStyle}
      />

      <TextInput
        value={confirm}
        onChangeText={v => setConfirm(v.replace(/\D/g, '').slice(0, 6))}
        placeholder="Confirm PIN"
        placeholderTextColor={c.muted}
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
        style={inputStyle}
      />

      <TouchableOpacity
        disabled={busy}
        onPress={() => void save()}
        style={[s.button, { backgroundColor: c.primary }]}
      >
        {busy ? (
          <ActivityIndicator color={c.onPrimary} />
        ) : (
          <Text style={{ color: c.onPrimary, fontWeight: '700' }}>
            Save PIN
          </Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 20 },
  heading: { fontSize: 28, fontWeight: '800' },
  input: {
    padding: 17,
    borderRadius: 15,
    borderWidth: 1,
    fontSize: 18,
  },
  button: {
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
  },
});
