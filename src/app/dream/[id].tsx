import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, Pressable,
  ScrollView, StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Trash2, Save } from 'lucide-react-native';
import { getDream } from '../../database/dreamRepository';
import { useDreamStore } from '../../store/dreamStore';
import type { Dream } from '../../types/dream';
import { useTheme } from '../../theme/useTheme';
import type { ThemeColors } from '../../theme/colors';

export default function DreamDetails() {
  const { colors: C } = useTheme();
  const s = createStyles(C);
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [dream, setDream] = useState<Dream | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const editDream = useDreamStore(state => state.editDream);
  const removeDream = useDreamStore(state => state.removeDream);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    getDream(id)
      .then(setDream)
      .catch(() => Alert.alert('Error', 'Unable to load dream.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <ActivityIndicator color={C.primary} />
      </SafeAreaView>
    );
  }

  if (!dream) {
    return (
      <SafeAreaView style={s.safe}>
        <Text style={s.label}>Dream not found.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={s.link}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const current = dream;

  async function save() {
    if (saving) return;

    if (!current.content.trim()) {
      Alert.alert('Dream required', 'Please enter your dream.');
      return;
    }

    setSaving(true);

    try {
      await editDream(current.id, current);
      router.back();
    } catch {
      Alert.alert('Error', 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      'Delete dream?',
      'This dream will be removed from your journal.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeDream(current.id);
              router.back();
            } catch {
              Alert.alert('Error', 'Unable to delete dream.');
            }
          }
        }
      ]
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.container}>
        <View style={s.header}>
          <Pressable onPress={() => router.back()}>
            <ArrowLeft color={C.text} size={26} />
          </Pressable>

          <Text style={s.heading}>Dream Details</Text>

          <Pressable onPress={confirmDelete}>
            <Trash2 color="#EF4444" size={23} />
          </Pressable>
        </View>

        <Text style={s.link}>{current.dreamDate}</Text>

        {([
          ['title', 'Dream title'],
          ['content', 'Your dream'],
          ['category', 'Dream type'],
          ['mood', 'Mood'],
          ['tags', 'Tags'],
          ['reflection', 'Personal reflection']
        ] as const).map(([key, label]) => (
          <View key={key} style={{ gap: 8 }}>
            <Text style={s.label}>{label}</Text>
            <TextInput
              value={current[key]}
              onChangeText={value =>
                setDream(previous => previous
                  ? { ...previous, [key]: value }
                  : previous)
              }
              multiline={key === 'content' || key === 'reflection'}
              textAlignVertical="top"
              style={[
                s.input,
                key === 'content' && { minHeight: 200 },
                key === 'reflection' && { minHeight: 100 }
              ]}
            />
          </View>
        ))}

        <Text style={s.label}>
          Vividness: {current.vividness}/10
        </Text>

        <View style={s.rating}>
          {Array.from({ length: 10 }, (_, i) => (
            <Pressable
              key={i}
              onPress={() => setDream(previous => previous
                ? { ...previous, vividness: i + 1 }
                : previous)}
              style={[
                s.ratingButton,
                i < current.vividness && {
                  backgroundColor: C.primary
                }
              ]}
            >
              <Text style={{
                color: i < current.vividness
                  ? C.onPrimary : C.text
              }}>{i + 1}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={s.save}
          onPress={save}
          disabled={saving}
        >
          <Save color={C.onPrimary} size={22} />
          <Text style={s.saveText}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (C: ThemeColors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  container: { padding: 20, gap: 18, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: {
    color: C.text, fontSize: 24,
    fontWeight: '800', flex: 1
  },
  label: { color: C.text, fontSize: 15, fontWeight: '600' },
  link: { color: C.primary, fontSize: 14 },
  input: {
    color: C.text, fontSize: 16, padding: 16,
    backgroundColor: C.card, borderRadius: 16,
    borderWidth: 1, borderColor: C.border
  },
  rating: { flexDirection: 'row', gap: 4 },
  ratingButton: {
    flex: 1, height: 36, borderRadius: 8,
    backgroundColor: C.card,
    alignItems: 'center', justifyContent: 'center'
  },
  save: {
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', gap: 10,
    backgroundColor: C.primary, borderRadius: 18, padding: 18
  },
  saveText: {
    color: C.onPrimary, fontSize: 17, fontWeight: '800'
  }
});
