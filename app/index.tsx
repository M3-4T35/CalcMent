import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Paper from '../src/components/Paper';
import { OPERATIONS, Operation, loadRecord } from '../src/game';
import { colors, fonts, DESKTOP_BREAKPOINT, LINE_HEIGHT } from '../src/theme';

// Écran d'accueil : choix de l'opération à travailler
export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= DESKTOP_BREAKPOINT;
  const router = useRouter();
  const [records, setRecords] = useState<Record<Operation, number>>({
    addition: 0,
    soustraction: 0,
    multiplication: 0,
  });

  // Recharge les records à chaque retour sur l'accueil
  useFocusEffect(
    useCallback(() => {
      Promise.all(OPERATIONS.map(({ op }) => loadRecord(op))).then(([a, s, m]) =>
        setRecords({ addition: a, soustraction: s, multiplication: m }),
      );
    }, []),
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.wrapper, isWide && styles.wrapperWide]}>
          <View style={isWide ? styles.introWide : styles.intro}>
            <Text style={[styles.title, isWide && styles.titleWide]}>CalcMent</Text>
            <Text style={styles.tagline}>
              Du calcul mental, une opération à la fois. Choisis ce que tu veux travailler et enchaîne les
              bonnes réponses pour battre ton record.
            </Text>
          </View>

          <Paper style={isWide ? styles.paperWide : undefined}>
            {OPERATIONS.map(({ op, symbol, label, hint }) => (
                <Pressable
                  key={op}
                  onPress={() => router.push({ pathname: '/game', params: { op } })}
                  accessibilityRole="link"
                  accessibilityLabel={`${label}, record ${records[op]}`}
                  style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                >
                  <Text style={styles.symbol}>{symbol}</Text>
                  <View style={styles.rowText}>
                    <Text style={styles.rowLabel}>{label}</Text>
                    <Text style={styles.rowHint}>{hint}</Text>
                  </View>
                  <View style={styles.recordBox}>
                    <Text style={styles.recordValue}>{records[op]}</Text>
                    <Text style={styles.recordLabel}>record</Text>
                  </View>
                </Pressable>
            ))}
          </Paper>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.desk },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  wrapper: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 28 },
  wrapperWide: { maxWidth: 1000, flexDirection: 'row', alignItems: 'center', gap: 56 },
  intro: { paddingHorizontal: 4 },
  introWide: { flex: 1 },
  title: {
    fontFamily: fonts.numbers,
    fontSize: 48,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -1,
  },
  titleWide: { fontSize: 72, lineHeight: 80 },
  tagline: {
    fontFamily: fonts.ui,
    fontSize: 17,
    lineHeight: 26,
    color: colors.graphite,
    marginTop: 8,
    maxWidth: 440,
  },
  paperWide: { flex: 1.1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: LINE_HEIGHT * 3,
    borderRadius: 4,
    paddingRight: 8,
  },
  rowPressed: { backgroundColor: 'rgba(31, 58, 147, 0.06)' },
  symbol: {
    fontFamily: fonts.numbers,
    fontSize: 44,
    color: colors.ink,
    width: 48,
    textAlign: 'center',
  },
  rowText: { flex: 1, marginLeft: 12 },
  rowLabel: { fontFamily: fonts.ui, fontSize: 20, fontWeight: '700', color: colors.graphite },
  rowHint: { fontFamily: fonts.ui, fontSize: 14, color: colors.muted, marginTop: 2 },
  recordBox: { alignItems: 'flex-end', minWidth: 56 },
  recordValue: {
    fontFamily: fonts.numbers,
    fontSize: 24,
    fontWeight: '700',
    color: colors.ink,
    fontVariant: ['tabular-nums', 'lining-nums'],
  },
  recordLabel: { fontFamily: fonts.ui, fontSize: 12, color: colors.muted },
});
