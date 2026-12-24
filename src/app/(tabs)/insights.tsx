import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  MoonStar, Flame, Eye, Sparkles, BarChart3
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

function distribution(values: string[]) {
  const counts: Record<string, number> = {};

  values.forEach(value => {
    if (value.trim()) {
      counts[value] = (counts[value] || 0) + 1;
    }
  });

  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

const palette = [
  '#00D9E8', '#8B5CF6', '#14B8A6',
  '#F59E0B', '#F87171', '#60A5FA',
  '#EC4899', '#A3E635'
];

export default function InsightsScreen() {
  const { colors: C } = useTheme();
  const s = createStyles(C);
  const { dreams, loadDreams } = useDreamStore();
  const [period, setPeriod] = useState('30 days');

  useEffect(() => {
    void loadDreams();
  }, [loadDreams]);

  const cutoff = new Date();

  cutoff.setDate(
    cutoff.getDate() - (period === '7 days' ? 6 : 29)
  );

  const filtered = period === 'All time'
    ? dreams
    : dreams.filter(d => d.dreamDate >= dateKey(cutoff));

  const total = filtered.length;

  const average = total
    ? (filtered.reduce((sum, d) => sum + d.vividness, 0)
      / total).toFixed(1)
    : '0';

  const lucid = total
    ? Math.round(filtered.filter(
        d => d.category === 'Lucid'
      ).length / total * 100)
    : 0;

  const recorded = new Set(dreams.map(d => d.dreamDate));
  const cursor = new Date();

  if (!recorded.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;

  while (recorded.has(dateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  const categories = distribution(filtered.map(d => d.category));
  const moods = distribution(filtered.map(d => d.mood));

  const tags = distribution(
    filtered.flatMap(d =>
      d.tags.split(',')
        .map(tag => tag.trim().toLowerCase())
        .filter(Boolean)
    )
  ).slice(0, 10);

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));

    const entries = dreams.filter(
      d => d.dreamDate === dateKey(date)
    );

    return {
      label: date.toLocaleDateString('en-GB', {
        weekday: 'short'
      }),
      count: entries.length,
      vividness: entries.length
        ? entries.reduce((sum, d) => sum + d.vividness, 0)
          / entries.length
        : 0
    };
  });

  const maximum = Math.max(1, ...week.map(d => d.count));

  const metrics = [
    { label: 'Total dreams', value: total, Icon: MoonStar },
    { label: 'Avg. vividness', value: average, Icon: Eye },
    { label: 'Current streak', value: streak + 'd', Icon: Flame },
    { label: 'Lucid dreams', value: lucid + '%', Icon: Sparkles }
  ];

  function renderDistribution(
    title: string,
    data: [string, number][]
  ) {
    return (
      <View style={s.card}>
        <Text style={s.sectionTitle}>{title}</Text>

        {data.length === 0 && (
          <Text style={s.muted}>Not enough dream data yet.</Text>
        )}

        {data.map(([label, count], i) => {
          const percentage = total
            ? Math.round(count / total * 100)
            : 0;

          return (
            <View key={label} style={{ gap: 8 }}>
              <View style={s.distributionHeader}>
                <Text style={s.label}>{label}</Text>
                <Text style={s.muted}>
                  {count} - {percentage}%
                </Text>
              </View>

              <View style={s.track}>
                <View style={{
                  width: percentage + '%',
                  height: 8,
                  borderRadius: 8,
                  backgroundColor: palette[i % palette.length]
                }} />
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.container}>
        <Text style={s.heading}>Dream Insights</Text>
        <Text style={s.muted}>
          Discover the patterns in your subconscious.
        </Text>

        <View style={s.filters}>
          {['7 days', '30 days', 'All time'].map(item => (
            <Pressable
              key={item}
              onPress={() => setPeriod(item)}
              style={[
                s.filter,
                period === item && s.activeFilter
              ]}
            >
              <Text style={{
                color: period === item ? C.onPrimary : C.muted,
                fontWeight: '700',
                fontSize: 13
              }}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <View style={s.metrics}>
          {metrics.map(({ label, value, Icon }) => (
            <View key={label} style={s.metric}>
              <Icon color={C.primary} size={24} />
              <Text style={s.number}>{value}</Text>
              <Text style={s.muted}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={s.card}>
          <View style={s.sectionHeader}>
            <BarChart3 color={C.primary} size={22} />
            <Text style={s.sectionTitle}>Dream activity</Text>
          </View>

          <Text style={s.muted}>Last 7 days</Text>

          <View style={s.chart}>
            {week.map((day, i) => (
              <View key={i} style={s.column}>
                <Text style={s.muted}>{day.count}</Text>

                <View style={s.barArea}>
                  <View style={[
                    s.bar,
                    {
                      height: Math.max(
                        3, day.count / maximum * 110
                      ),
                      opacity: day.count ? 1 : 0.2
                    }
                  ]} />
                </View>

                <Text style={s.chartLabel}>{day.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.sectionTitle}>Vividness trends</Text>
          <Text style={s.muted}>Daily average - last 7 days</Text>

          <View style={s.chart}>
            {week.map((day, i) => (
              <View key={i} style={s.column}>
                <Text style={s.muted}>
                  {day.count ? day.vividness.toFixed(1) : '-'}
                </Text>

                <View style={s.barArea}>
                  <View style={[
                    s.bar,
                    {
                      backgroundColor: '#8B5CF6',
                      height: Math.max(3, day.vividness * 11),
                      opacity: day.count ? 1 : 0.2
                    }
                  ]} />
                </View>

                <Text style={s.chartLabel}>{day.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {renderDistribution('Dream categories', categories)}
        {renderDistribution('Dream moods', moods)}

        <View style={s.card}>
          <Text style={s.sectionTitle}>Recurring themes</Text>
          <Text style={s.muted}>
            Based on your most frequently used tags.
          </Text>

          <View style={s.tags}>
            {tags.map(([tag, count]) => (
              <View key={tag} style={s.tag}>
                <Text style={s.tagText}>{tag} - {count}</Text>
              </View>
            ))}
          </View>

          {tags.length === 0 && (
            <Text style={s.muted}>
              Add tags to your dreams to discover recurring themes.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (C: ThemeColors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  container: { padding: 20, gap: 16, paddingBottom: 40 },
  heading: { color: C.text, fontSize: 28, fontWeight: '800' },
  muted: { color: C.muted, fontSize: 12, lineHeight: 19 },
  filters: {
    flexDirection: 'row', backgroundColor: C.card,
    borderRadius: 16, padding: 4, gap: 4
  },
  filter: {
    flex: 1, alignItems: 'center',
    paddingVertical: 12, borderRadius: 12
  },
  activeFilter: { backgroundColor: C.primary },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metric: {
    flexGrow: 1, flexBasis: '45%', padding: 18, gap: 8,
    backgroundColor: C.card, borderRadius: 20,
    borderWidth: 1, borderColor: C.border
  },
  number: { color: C.primary, fontSize: 32, fontWeight: '800' },
  card: {
    backgroundColor: C.card, borderRadius: 22,
    padding: 18, gap: 16,
    borderWidth: 1, borderColor: C.border
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionTitle: { color: C.text, fontSize: 18, fontWeight: '700' },
  chart: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  column: { flex: 1, alignItems: 'center', gap: 8 },
  barArea: { height: 110, justifyContent: 'flex-end', width: '100%' },
  bar: { backgroundColor: C.primary, borderRadius: 6, width: '100%' },
  chartLabel: { color: C.muted, fontSize: 10 },
  distributionHeader: {
    flexDirection: 'row', justifyContent: 'space-between'
  },
  label: { color: C.text, fontSize: 14 },
  track: { height: 8, borderRadius: 8, backgroundColor: C.border },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: C.primary + '18', paddingHorizontal: 12,
    paddingVertical: 9, borderRadius: 14
  },
  tagText: { color: C.primary, fontSize: 12 }
});
