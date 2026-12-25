import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Send, ShieldCheck } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';
import type { ThemeColors } from '../theme/colors';

const DEVELOPER_EMAIL = 'mrmathiers@gmail.com';

const SUBJECTS = [
  'General enquiry',
  'Bug report',
  'Feature request',
  'Backup issue',
  'Privacy concern',
];

export default function ContactScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const s = createStyles(colors);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');

  async function sendMessage() {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Alert.alert(
        'Missing information',
        'Please complete all fields.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert(
        'Invalid email',
        'Please enter a valid email address.'
      );
      return;
    }

    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      '',
      message.trim(),
      '',
      'Sent from Dreamscape',
    ].join('\n');

    const url =
      `mailto:${DEVELOPER_EMAIL}` +
      `?subject=${encodeURIComponent(`Dreamscape - ${subject}`)}` +
      `&body=${encodeURIComponent(body)}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Email unavailable',
        `Please contact ${DEVELOPER_EMAIL} directly.`
      );
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={s.container}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={s.back}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color={colors.primary} />
            <Text style={s.backText}>Back</Text>
          </TouchableOpacity>

          <Text style={s.heading}>Contact developer</Text>

          <Text style={s.subtitle}>
            Have a suggestion, question or problem?
            We'd love to hear from you.
          </Text>

          <Text style={s.label}>Your name</Text>
          <TextInput
            style={s.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={colors.muted}
            maxLength={100}
          />

          <Text style={s.label}>Email address</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={254}
          />

          <Text style={s.label}>Subject</Text>

          <View style={s.subjects}>
            {SUBJECTS.map(item => (
              <TouchableOpacity
                key={item}
                onPress={() => setSubject(item)}
                style={[
                  s.chip,
                  subject === item && s.activeChip,
                ]}
              >
                <Text style={[
                  s.chipText,
                  subject === item && {
                    color: colors.onPrimary,
                  },
                ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.label}>Message</Text>

          <TextInput
            style={[s.input, s.message]}
            value={message}
            onChangeText={setMessage}
            placeholder="Write your message here..."
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
            maxLength={5000}
          />

          <Text style={s.counter}>
            {message.length}/5000
          </Text>

          <TouchableOpacity
            style={s.sendButton}
            onPress={sendMessage}
          >
            <Send size={19} color={colors.onPrimary} />
            <Text style={s.sendText}>Compose email</Text>
          </TouchableOpacity>

          <Text style={s.subtitle}>
            Your email application will open for you
            to review and send your message.
          </Text>

          <View style={s.privacy}>
            <ShieldCheck size={20} color={colors.success} />
            <Text style={s.privacyText}>
              Your dream records are never automatically
              attached to support messages.
            </Text>
          </View>

          <Text style={s.footer}>
            DREAMSCAPE SUPPORT
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: c.background,
  },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  backText: {
    color: c.primary,
    fontSize: 15,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    color: c.text,
    marginBottom: 10,
  },
  subtitle: {
    color: c.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 22,
  },
  label: {
    color: c.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
  },
  input: {
    backgroundColor: c.card,
    borderColor: c.border,
    borderWidth: 1,
    borderRadius: 13,
    padding: 15,
    color: c.text,
    fontSize: 15,
    marginBottom: 20,
  },
  subjects: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 22,
  },
  chip: {
    backgroundColor: c.card,
    borderColor: c.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  activeChip: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  chipText: {
    color: c.text,
    fontSize: 13,
  },
  message: {
    minHeight: 150,
    marginBottom: 5,
  },
  counter: {
    color: c.muted,
    fontSize: 11,
    textAlign: 'right',
    marginBottom: 22,
  },
  sendButton: {
    backgroundColor: c.primary,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sendText: {
    color: c.onPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  privacy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: c.card,
    padding: 15,
    borderRadius: 12,
  },
  privacyText: {
    color: c.muted,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  footer: {
    color: c.muted,
    fontSize: 10,
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 30,
  },
});
