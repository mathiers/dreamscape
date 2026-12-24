import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, StyleSheet,
  FlatList, Pressable, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Search, Plus, MoonStar, ChevronRight, CloudOff
} from 'lucide-react-native';
import { useDreamStore } from '../../store/dreamStore';
import { useTheme } from '../../theme/useTheme';
import type { ThemeColors } from '../../theme/colors';

export default function JournalScreen() {
  const { colors: C } = useTheme();
  const s = createStyles(C);
  const router = useRouter();
  const { dreams, loading, error, loadDreams } = useDreamStore();
  const [query, setQuery] = useState('');

  useEffect(() => {
    void loadDreams();
  }, [loadDreams]);

  const filtered = dreams.filter(dream =>
    [
      dream.title, dream.content, dream.tags,
      dream.category, dream.mood
    ].join(' ').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.heading}>Dream Journal</Text>
          <Text style={s.muted}>
            {dreams.length} dreams recorded
          </Text>
        </View>

        <Pressable
          style={s.add}
          onPress={() => router.push('/dream/new')}
        >
          <Plus color={C.onPrimary} size={26} />
        </Pressable>
      </View>

      <View style={s.search}>
        <Search color={C.muted} size={21} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search your dreams..."
          placeholderTextColor={C.muted}
          style={s.searchInput}
        />
      </View>

      {loading && <ActivityIndicator color={C.primary} />}

      {error && (
        <Text style={s.error}>{error}</Text>
      )}

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshing={loading}
        onRefresh={loadDreams}
        ListEmptyComponent={
          !loading && !error ? (
            <View style={s.empty}>
              <MoonStar color={C.primary} size={48} />
              <Text style={s.title}>
                {query ? 'No matching dreams' : 'No dreams yet'}
              </Text>
              <Text style={s.muted}>
                {query
                  ? 'Try a different search.'
                  : 'Your dream journey begins here.'}
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            style={s.card}
            onPress={() => router.push({
              pathname: '/dream/[id]',
              params: { id: item.id }
            })}
          >
            <View style={s.thumbnail}>
              <MoonStar color={C.primary} size={28} />
            </View>

            <View style={{ flex: 1, gap: 6 }}>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.muted}>{item.dreamDate}</Text>
              <Text style={s.preview} numberOfLines={2}>
                {item.content}
              </Text>

              <View style={s.tags}>
                <Text style={s.tag}>{item.category}</Text>
                <Text style={s.tag}>{item.mood}</Text>
                <Text style={s.tag}>{item.vividness}/10</Text>
              </View>
            </View>

            <View style={{ gap: 14, alignItems: 'center' }}>
              <ChevronRight color={C.muted} size={20} />
              {item.syncStatus === 'pending' && (
                <CloudOff color={C.muted} size={15} />
              )}
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const createStyles = (C: ThemeColors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    padding: 20, gap: 12
  },
  heading: { color: C.text, fontSize: 28, fontWeight: '800' },
  muted: { color: C.muted, fontSize: 13, lineHeight: 20 },
  add: {
    width: 48, height: 48, borderRadius: 18,
    backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center'
  },
  search: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.card, borderRadius: 18,
    paddingHorizontal: 16, marginHorizontal: 20,
    borderWidth: 1, borderColor: C.border, gap: 10
  },
  searchInput: {
    flex: 1, color: C.text, fontSize: 15, paddingVertical: 14
  },
  list: { padding: 20, gap: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.card, borderRadius: 20,
    borderWidth: 1, borderColor: C.border,
    padding: 14, gap: 12
  },
  thumbnail: {
    width: 55, height: 65, borderRadius: 14,
    backgroundColor: C.primary + '20',
    alignItems: 'center', justifyContent: 'center'
  },
  title: { color: C.text, fontSize: 17, fontWeight: '700' },
  preview: { color: C.muted, fontSize: 13, lineHeight: 19 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    color: C.primary, backgroundColor: C.primary + '18',
    borderRadius: 10, paddingHorizontal: 8,
    paddingVertical: 4, fontSize: 10
  },
  empty: { alignItems: 'center', padding: 35, gap: 14 },
  error: { color: '#EF4444', padding: 20 }
});

