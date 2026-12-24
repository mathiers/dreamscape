import { useEffect, useState } from 'react';
import {
  View, Text, Pressable, ScrollView, StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft, ChevronRight, MoonStar, CalendarDays
} from 'lucide-react-native';
import { useDreamStore } from '../../store/dreamStore';
import { useTheme } from '../../theme/useTheme';
import type { ThemeColors } from '../../theme/colors';

function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

export default function CalendarScreen() {
  const { colors: C } = useTheme();
  const s = createStyles(C);
  const router = useRouter();
  const { dreams, loadDreams } = useDreamStore();
  const [month, setMonth] = useState(new Date());
  const [selected, setSelected] = useState(dateKey(new Date()));

  useEffect(() => {
    void loadDreams();
  }, [loadDreams]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();

  const cells = Array.from(
    { length: Math.ceil((offset + totalDays) / 7) * 7 },
    (_, i) => {
      const day = i - offset + 1;
      return day > 0 && day <= totalDays ? day : null;
    }
  );

  const monthTitle = month.toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric'
  });

  const monthPrefix = dateKey(firstDay).slice(0, 7);
  const monthDreams = dreams.filter(d =>
    d.dreamDate.startsWith(monthPrefix)
  );

  const selectedDreams = dreams.filter(
    d => d.dreamDate === selected
  );

  const recordedDays = new Set(
    monthDreams.map(d => d.dreamDate)
  ).size;

  function changeMonth(amount: number) {
    const next = new Date(year, monthIndex + amount, 1);
    setMonth(next);
    setSelected(dateKey(next));
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.container}>
        <Text style={s.heading}>Dream Calendar</Text>
        <Text style={s.muted}>
          Explore your dreams through time.
        </Text>

        <View style={s.card}>
          <View style={s.monthHeader}>
            <Pressable
              style={s.arrow}
              onPress={() => changeMonth(-1)}
            >
              <ChevronLeft color={C.primary} size={24} />
            </Pressable>

            <Text style={s.monthTitle}>{monthTitle}</Text>

            <Pressable
              style={s.arrow}
              onPress={() => changeMonth(1)}
            >
              <ChevronRight color={C.primary} size={24} />
            </Pressable>
          </View>

          <View style={s.week}>
            {['M','T','W','T','F','S','S'].map((day, i) => (
              <Text key={i} style={s.weekDay}>{day}</Text>
            ))}
          </View>

          <View style={s.calendar}>
            {cells.map((day, i) => {
              const key = day
                ? dateKey(new Date(year, monthIndex, day))
                : '';

              const count = dreams.filter(
                d => d.dreamDate === key
              ).length;

              const active = selected === key;
              const today = key === dateKey(new Date());

              return (
                <View key={i} style={s.cell}>
                  {day !== null && (
                    <Pressable
                      onPress={() => setSelected(key)}
                      style={[
                        s.day,
                        count > 0 && s.recorded,
                        today && s.today,
                        active && s.selected
                      ]}
                    >
                      <Text style={[
                        s.dayText,
                        active && { color: C.onPrimary }
                      ]}>
                        {day}
                      </Text>

                      {count > 0 && (
                        <View style={[
                          s.dot,
                          active && {
                            backgroundColor: C.onPrimary
                          }
                        ]} />
                      )}
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>

          <Pressable
            style={s.todayButton}
            onPress={() => {
              setMonth(new Date());
              setSelected(dateKey(new Date()));
            }}
          >
            <CalendarDays color={C.primary} size={17} />
            <Text style={s.link}>Back to today</Text>
          </Pressable>
        </View>

        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.number}>{monthDreams.length}</Text>
            <Text style={s.muted}>Dreams this month</Text>
          </View>

          <View style={s.stat}>
            <Text style={s.number}>{recordedDays}</Text>
            <Text style={s.muted}>Days recorded</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>
          {new Date(selected + 'T12:00:00').toLocaleDateString(
            'en-GB',
            { weekday: 'long', day: 'numeric', month: 'long' }
          )}
        </Text>

        {selectedDreams.length === 0 ? (
          <View style={s.empty}>
            <MoonStar color={C.muted} size={34} />
            <Text style={s.muted}>No dreams recorded on this day.</Text>
          </View>
        ) : (
          selectedDreams.map(dream => (
            <Pressable
              key={dream.id}
              style={s.dreamCard}
              onPress={() => router.push({
                pathname: '/dream/[id]',
                params: { id: dream.id }
              })}
            >
              <MoonStar color={C.primary} size={26} />

              <View style={{ flex: 1, gap: 6 }}>
                <Text style={s.dreamTitle}>{dream.title}</Text>
                <Text style={s.muted} numberOfLines={2}>
                  {dream.content}
                </Text>
                <Text style={s.link}>
                  {dream.category} - {dream.mood} - {dream.vividness}/10
                </Text>
              </View>

              <ChevronRight color={C.muted} size={20} />
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (C: ThemeColors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  container: { padding: 20, gap: 16, paddingBottom: 40 },
  heading: { color: C.text, fontSize: 28, fontWeight: '800' },
  muted: { color: C.muted, fontSize: 13, lineHeight: 20 },
  card: {
    backgroundColor: C.card, borderRadius: 24,
    borderWidth: 1, borderColor: C.border, padding: 14
  },
  monthHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 20
  },
  monthTitle: { color: C.text, fontSize: 19, fontWeight: '700' },
  arrow: {
    padding: 8, borderRadius: 12, backgroundColor: C.surface
  },
  week: { flexDirection: 'row', marginBottom: 8 },
  weekDay: {
    width: '14.2857%', textAlign: 'center',
    color: C.muted, fontSize: 12
  },
  calendar: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.2857%', padding: 3 },
  day: {
    aspectRatio: 1, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center'
  },
  dayText: { color: C.text, fontSize: 14, fontWeight: '600' },
  recorded: { backgroundColor: C.primary + '20' },
  today: { borderWidth: 1, borderColor: C.primary },
  selected: { backgroundColor: C.primary },
  dot: {
    width: 4, height: 4, borderRadius: 2,
    backgroundColor: C.primary, position: 'absolute', bottom: 5
  },
  todayButton: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8, paddingTop: 18
  },
  link: { color: C.primary, fontSize: 12, fontWeight: '600' },
  stats: { flexDirection: 'row', gap: 12 },
  stat: {
    flex: 1, backgroundColor: C.card, padding: 18,
    borderRadius: 20, borderWidth: 1, borderColor: C.border
  },
  number: { color: C.primary, fontSize: 32, fontWeight: '800' },
  sectionTitle: { color: C.text, fontSize: 19, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 25, gap: 12 },
  dreamCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.card, padding: 16, borderRadius: 18,
    borderWidth: 1, borderColor: C.border
  },
  dreamTitle: { color: C.text, fontSize: 16, fontWeight: '700' }
});
