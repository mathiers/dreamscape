import GuestTrialGate from '../../components/GuestTrialGate';
import { useState } from 'react';
import { useDreamStore } from '../../store/dreamStore';
import {
  View, Text, TextInput, StyleSheet,
  Pressable, ScrollView, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, MoonStar, Save } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import type { ThemeColors } from '../../theme/colors';

const categories = [
  'Normal', 'Lucid', 'Recurring',
  'Nightmare', 'Spiritual', 'Other'
];

export default function NewDreamScreen() {
  return (
    <GuestTrialGate>
      {remaining => <NewDreamForm remaining={remaining} />}
    </GuestTrialGate>
  );
}

function NewDreamForm({
  remaining,
}: {
  remaining: number | null;
}) {
  const { colors: C } = useTheme();
  const s = createStyles(C);
  const router = useRouter();
  const addDream = useDreamStore(state => state.addDream);
  const [saving, setSaving] = useState(false);
  const [mood, setMood] = useState('Neutral');
  const [tags, setTags] = useState('');
  const [reflection, setReflection] = useState('');
  const [title, setTitle] = useState('');
  const [dream, setDream] = useState('');
  const [category, setCategory] = useState('Normal');
  const [vividness, setVividness] = useState(5);

  async function handleSave() {
    if (saving) return;

    if (!dream.trim()) {
      Alert.alert(
        'Dream required',
        'Write something about your dream first.'
      );
      return;
    }

    setSaving(true);

    try {
      const today = new Date();
      const dreamDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
      ].join('-');

      await addDream({
        title,
        content: dream,
        dreamDate,
        category,
        mood,
        vividness,
        tags,
        reflection
      });

      router.back();
    } catch (error) {
      Alert.alert(
        'Unable to save',
        error instanceof Error
          ? error.message
          : 'Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.container}>
        <View style={s.header}>
          <MoonStar color={C.primary} size={30} />
          <Text style={s.heading}>New Dream</Text>
          <Pressable onPress={() => {
            if (title.trim() || dream.trim()) {
              Alert.alert(
                'Discard draft?',
                'This dream has not been saved.',
                [
                  { text: 'Keep writing', style: 'cancel' },
                  { text: 'Discard', style: 'destructive',
                    onPress: () => router.back() }
                ]
              );
            } else {
              router.back();
            }
          }}>
            <X color={C.text} size={26} />
          </Pressable>
        </View>

        <Text style={s.date}>
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long', day: 'numeric',
            month: 'long', year: 'numeric'
          })}
        </Text>

        {remaining !== null && (
          <Text style={s.notice}>
            Sign in with Google to unlock unlimited journaling and optional cloud backup. {remaining} guest entries remaining.
          </Text>
        )}

        <Text style={s.label}>Dream title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Give your dream a name..."
          placeholderTextColor={C.muted}
          style={s.input}
        />

        <Text style={s.label}>What did you dream about?</Text>
        <TextInput
          value={dream}
          onChangeText={setDream}
          placeholder="I remember..."
          placeholderTextColor={C.muted}
          multiline
          textAlignVertical="top"
          style={[s.input, { minHeight: 210 }]}
        />

        <Text style={s.label}>Dream type</Text>
        <View style={s.chips}>
          {categories.map(item => (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              style={[
                s.chip,
                category === item && s.activeChip
              ]}
            >
              <Text style={{
                color: category === item ? C.primary : C.muted
              }}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.label}>How did the dream make you feel?</Text>
        <View style={s.chips}>
          {['Neutral', 'Calm', 'Happy', 'Sad', 'Afraid',
            'Confused', 'Excited', 'Anxious'].map(item => (
            <Pressable
              key={item}
              onPress={() => setMood(item)}
              style={[s.chip, mood === item && s.activeChip]}
            >
              <Text style={{
                color: mood === item ? C.primary : C.muted
              }}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.label}>Tags</Text>
        <TextInput
          value={tags}
          onChangeText={setTags}
          placeholder="Flying, family, water..."
          placeholderTextColor={C.muted}
          style={s.input}
        />

        <Text style={s.label}>Personal reflection</Text>
        <TextInput
          value={reflection}
          onChangeText={setReflection}
          placeholder="What might this dream mean to you?"
          placeholderTextColor={C.muted}
          multiline
          textAlignVertical="top"
          style={[s.input, { minHeight: 100 }]}
        />

        <Text style={s.label}>Vividness: {vividness}/10</Text>
        <View style={s.rating}>
          {Array.from({ length: 10 }, (_, i) => (
            <Pressable
              key={i}
              onPress={() => setVividness(i + 1)}
              style={[
                s.ratingButton,
                i < vividness && { backgroundColor: C.primary }
              ]}
            >
              <Text style={{
                color: i < vividness ? C.onPrimary : C.muted,
                fontSize: 12,
                fontWeight: '700'
              }}>{i + 1}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={s.save}
          onPress={handleSave}
          disabled={saving}
        >
          <Save color={C.onPrimary} size={22} />
          <Text style={s.saveText}>{saving ? "Saving..." : "Save Dream"}</Text>
        </Pressable>
        <Text style={s.notice}>
          Saved privately on your device. Google backup coming soon.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (C: ThemeColors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  container: { padding: 20, gap: 16, paddingBottom: 40 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12
  },
  heading: {
    color: C.text, fontSize: 26, fontWeight: '800', flex: 1
  },
  date: { color: C.primary, fontSize: 14 },
  label: { color: C.text, fontSize: 15, fontWeight: '600' },
  input: {
    backgroundColor: C.card, borderRadius: 16,
    borderWidth: 1, borderColor: C.border,
    padding: 16, color: C.text, fontSize: 16
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 11,
    borderRadius: 24, backgroundColor: C.card,
    borderWidth: 1, borderColor: C.border
  },
  activeChip: {
    borderColor: C.primary, backgroundColor: C.primary + '20'
  },
  rating: { flexDirection: 'row', gap: 4 },
  ratingButton: {
    flex: 1, height: 36, borderRadius: 8,
    backgroundColor: C.card, alignItems: 'center',
    justifyContent: 'center'
  },
  save: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 12,
    backgroundColor: C.primary, borderRadius: 20,
    padding: 18, marginTop: 10
  },
  saveText: {
    color: C.onPrimary, fontSize: 18, fontWeight: '800'
  },
  notice: { color: C.muted, fontSize: 12, textAlign: 'center' }
});



