import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MoonStar } from 'lucide-react-native';
import { colors as C } from '../theme/colors';

type Props = {
  title: string;
  description: string;
};

export default function ScreenPlaceholder({
  title, description
}: Props) {
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <MoonStar color={C.primary} size={45} />
        <Text style={s.title}>{title}</Text>
        <Text style={s.description}>{description}</Text>
        <View style={s.card}>
          <Text style={s.status}>Coming in the next phase</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  container: { padding: 24, gap: 18 },
  title: { color: C.text, fontSize: 32, fontWeight: '800' },
  description: { color: C.muted, fontSize: 16, lineHeight: 25 },
  card: {
    padding: 24, borderRadius: 20,
    backgroundColor: C.card, borderWidth: 1,
    borderColor: C.border
  },
  status: { color: C.primary, fontSize: 15 }
});
