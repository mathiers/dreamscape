import { useGoogleBackupStatus } from '../../services/useGoogleBackupStatus';
import { Cloud as ConnectedCloud } from 'lucide-react-native';

import { useState, useEffect } from 'react';
import { useDreamStore } from '../../store/dreamStore';
import {
  View, Text, StyleSheet, ScrollView,
  Pressable, useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  MoonStar, Search, Settings, PenLine,
  ArrowRight, ChevronRight, CalendarDays,
  Smile, Cloud, Waves, FileSpreadsheet,
  CloudOff, BookOpen, Mic
} from 'lucide-react-native';

import CelestialSky from '../../components/CelestialSky';
import { useTheme } from '../../theme/useTheme';
import type { ThemeColors } from '../../theme/colors';

const moods = ['Calm', 'Happy', 'Sad', 'Anxious', 'Excited'];

export default function HomeScreen() {
  const backup = useGoogleBackupStatus();
  const { colors: C } = useTheme();
  const s = createStyles(C);
  const router = useRouter();
  const { dreams, loadDreams } = useDreamStore();

  useEffect(() => {
    void loadDreams();
  }, [loadDreams]);
  
  
  const [mood, setMood] = useState(0);
  const { width } = useWindowDimensions();

  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12
    ? 'Good morning'
    : hour < 18
      ? 'Good afternoon'
      : 'Good evening';

  const month = today.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  const days = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i - 2);
    return d;
  });

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={s.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <View style={s.logo}>
            <MoonStar color={C.primary} size={34} />
            <View>
              <Text style={s.brand}>Dreamscape</Text>
              <Text style={s.subtitle}>D R E A M  J O U R N A L</Text>
            </View>
          </View>

          <View style={s.headerActions}>
            <Pressable
              style={s.iconButton}
              onPress={() => router.push('/journal')}
            >
              <Search color={C.text} size={20} />
            </Pressable>
            <Pressable
              style={s.iconButton}
              onPress={() => router.push('/profile')}
            >
              <Settings color={C.text} size={20} />
            </Pressable>
          </View>
        </View>

        <View style={s.hero}>
          <View style={StyleSheet.absoluteFill}>
            <CelestialSky />
          </View>

          <LinearGradient
            colors={['#030B17DD', '#030B1744', '#030B1700']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />

          <View style={s.heroContent}>
            <Text style={s.greeting}>{greeting}</Text>
            <Text style={s.heroTitle}>
              Record your{'\n'}dream.
            </Text>
            <Text style={s.heroDescription}>
              Capture, reflect and discover{'\n'}
              the patterns in your dreams.
            </Text>
          </View>
        </View>

        <Pressable onPress={() => router.push('/dream/new')}>
          <LinearGradient
            colors={['#06B6D4', '#0E7490', '#0891B2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.recordButton}
          >
            <PenLine color="#FFFFFF" size={27} />
            <Text style={s.recordText}>Record Dream</Text>
            <ArrowRight color="#FFFFFF" size={25} />
          </LinearGradient>
        </Pressable>

        <Pressable
          style={s.voiceButton}
          onPress={() => router.push('/dream/new')}
        >
          <Mic color={C.primary} size={17} />
          <Text style={s.voiceText}>Quick capture</Text>
        </Pressable>

        <View style={s.grid}>
          <Pressable
            style={[s.card, { flex: 1 }]}
            onPress={() => setMood((mood + 1) % moods.length)}
          >
            <View style={s.cardHeader}>
              <Smile color={C.primary} size={18} />
              <Text style={s.cardTitle}>Today's Mood</Text>
            </View>

            <View style={s.moodContent}>
              <View style={s.moodCircle}>
                <Smile color={C.primary} size={32} />
              </View>
              <Text style={s.moodText}>{moods[mood]}</Text>
            </View>

            <View style={s.moodBars}>
              {moods.map((_, i) => (
                <View
                  key={i}
                  style={[
                    s.moodBar,
                    { backgroundColor: i === mood
                      ? C.primary : C.border }
                  ]}
                />
              ))}
            </View>
          </Pressable>

          <Pressable
            style={[s.card, { flex: 1 }]}
            onPress={() => router.push('/calendar')}
          >
            <View style={s.cardHeader}>
              <CalendarDays color={C.primary} size={18} />
              <Text style={s.cardTitle}>Calendar</Text>
            </View>
            <Text style={s.month}>{month}</Text>

            <View style={s.calendarRow}>
              {days.map((day, i) => (
                <View key={i} style={s.dayColumn}>
                  <Text style={s.dayLabel}>
                    {day.toLocaleDateString('en-GB', {
                      weekday: 'narrow'
                    })}
                  </Text>
                  <View style={[
                    s.dayCircle,
                    i === 2 && s.activeDay
                  ]}>
                    <Text style={[
                      s.dayNumber,
                      i === 2 && { color: C.onPrimary }
                    ]}>
                      {day.getDate()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Pressable>
        </View>

        <View style={s.sectionHeader}>
          <View style={s.cardHeader}>
            <BookOpen color={C.primary} size={22} />
            <Text style={s.sectionTitle}>Recent Dreams</Text>
          </View>

          <Pressable onPress={() => router.push('/journal')}>
            <Text style={s.link}>View all</Text>
          </Pressable>
        </View>

        {dreams.length === 0 ? (
          <View style={s.card}>
            <Text style={s.emptyTitle}>
              Your story starts here
            </Text>

            <Text style={s.muted}>
              Record your first dream and begin discovering
              your dream patterns.
            </Text>

            <Pressable
              style={{ marginTop: 14 }}
              onPress={() => router.push('/dream/new')}
            >
              <Text style={s.link}>Write your first dream</Text>
            </Pressable>
          </View>
        ) : (
          dreams.slice(0, 3).map(item => (
            <Pressable
              key={item.id}
              style={s.dreamCard}
              onPress={() => router.push({
                pathname: '/dream/[id]',
                params: { id: item.id }
              })}
            >
              <LinearGradient
                colors={['#164E63', '#172554']}
                style={s.dreamImage}
              >
                <MoonStar color="#67E8F9" size={28} />
              </LinearGradient>

              <View style={{ flex: 1 }}>
                <Text style={s.dreamTitle}>{item.title}</Text>
                <Text style={s.muted}>{item.dreamDate}</Text>

                <Text style={s.muted} numberOfLines={1}>
                  {item.content}
                </Text>

                <Text style={s.tag}>
                  {item.category} - {item.mood}
                </Text>
              </View>

              <ChevronRight color={C.muted} size={20} />
            </Pressable>
          ))
        )}

        <Pressable
          style={s.backupCard}
          onPress={() => router.push('/profile')}
        >
          <FileSpreadsheet color={C.success} size={34} />

          <View style={{ flex: 1 }}>
            <Text style={s.dreamTitle}>
              Google Sheets Backup
            </Text>
            <Text style={s.muted}>{backup.text}</Text>
          </View>

          {backup.connected ? (
            <ConnectedCloud color={C.success} size={24} />
          ) : (
            <CloudOff color={C.muted} size={21} />
          )}
        </Pressable>

        <Text style={s.footer}>
          Your dreams. Your journey. Your story.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (C: ThemeColors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  container: { padding: 18, paddingBottom: 30, gap: 16 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 8
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brand: { color: C.text, fontSize: 23, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 8, marginTop: 3 },
  headerActions: { flexDirection: 'row', gap: 7 },
  iconButton: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: C.card, alignItems: 'center',
    justifyContent: 'center', borderWidth: 1,
    borderColor: C.border
  },
  hero: {
    height: 225, borderRadius: 24,
    overflow: 'hidden', justifyContent: 'center'
  },
  heroContent: { padding: 18 },
  greeting: { color: '#A5F3FC', fontSize: 15, marginBottom: 10 },
  heroTitle: {
    color: C.white, fontSize: 39,
    fontWeight: '800', lineHeight: 43
  },
  heroDescription: {
    color: '#CBD5E1', fontSize: 13,
    lineHeight: 20, marginTop: 12
  },
  recordButton: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 23, paddingVertical: 20,
    borderRadius: 25, borderWidth: 1,
    borderColor: '#67E8F9', elevation: 8,
    shadowColor: C.primary
  },
  recordText: { color: C.white, fontSize: 22, fontWeight: '800' },
  voiceButton: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8
  },
  voiceText: { color: C.primary, fontSize: 13 },
  grid: { flexDirection: 'row', gap: 10 },
  card: {
    backgroundColor: C.card, borderRadius: 20,
    padding: 14, borderWidth: 1, borderColor: C.border
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 7
  },
  cardTitle: { color: C.text, fontSize: 13, fontWeight: '600' },
  moodContent: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, marginTop: 15
  },
  moodCircle: {
    backgroundColor: C.primary + '20', width: 45, height: 45,
    borderRadius: 24, justifyContent: 'center',
    alignItems: 'center', borderWidth: 1,
    borderColor: C.primary
  },
  moodText: { color: C.text, fontSize: 16, fontWeight: '700' },
  moodBars: { flexDirection: 'row', gap: 4, marginTop: 13 },
  moodBar: { flex: 1, height: 6, borderRadius: 4 },
  month: {
    color: C.text, fontSize: 15,
    fontWeight: '700', marginTop: 12
  },
  calendarRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 10
  },
  dayColumn: { alignItems: 'center', gap: 5 },
  dayLabel: { color: C.muted, fontSize: 10 },
  dayCircle: {
    width: 23, height: 23, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center'
  },
  activeDay: { backgroundColor: C.primary },
  dayNumber: { color: C.text, fontSize: 11, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 5
  },
  sectionTitle: { color: C.text, fontSize: 20, fontWeight: '700' },
  link: { color: C.primary, fontSize: 13, fontWeight: '600' },
  emptyTitle: {
    color: C.text, fontSize: 17,
    fontWeight: '700', marginBottom: 8
  },
  muted: { color: C.muted, fontSize: 12, lineHeight: 19 },
  previewLabel: {
    color: C.muted, fontSize: 10, letterSpacing: 2
  },
  dreamCard: {
    flexDirection: 'row', alignItems: 'center',
    gap: 13, padding: 12, borderRadius: 18,
    backgroundColor: C.card, borderWidth: 1,
    borderColor: C.border
  },
  dreamImage: {
    width: 67, height: 67, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center'
  },
  dreamTitle: { color: C.text, fontSize: 15, fontWeight: '700' },
  tag: { color: C.primary, fontSize: 11, marginTop: 4 },
  backupCard: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, backgroundColor: C.card,
    borderRadius: 20, padding: 17,
    borderWidth: 1, borderColor: C.border
  },
  footer: {
    color: C.muted, fontSize: 11,
    textAlign: 'center', marginTop: 5
  }
});





