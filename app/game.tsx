import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Paper from '../src/components/Paper';
import {
  OPERATIONS,
  Operation,
  Problem,
  generateProblem,
  isOperation,
  loadRecord,
  saveRecord,
  symbolFor,
} from '../src/game';
import { colors, fonts, DESKTOP_BREAKPOINT, LINE_HEIGHT, webNoOutline } from '../src/theme';

type Feedback = 'none' | 'correct' | 'incorrect';

const NEXT_PROBLEM_DELAY = 600;

// Écran de jeu
export default function GameScreen() {
  const params = useLocalSearchParams<{ op?: string }>();
  const router = useRouter();
  const initialOp: Operation = isOperation(params.op) ? params.op : 'addition';

  const { width } = useWindowDimensions();
  const isWide = width >= DESKTOP_BREAKPOINT;

  const [problem, setProblem] = useState<Problem>(() => generateProblem(initialOp));
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [record, setRecord] = useState(0);
  const [newRecord, setNewRecord] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>('none');

  const inputRef = useRef<TextInput>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const operation = problem.operation;

  // Charge le record de l'opération courante
  useEffect(() => {
    let active = true;
    loadRecord(operation).then((value) => active && setRecord(value));
    return () => {
      active = false;
    };
  }, [operation]);

  // Nettoie le minuteur si on quitte l'écran
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const nextProblem = useCallback((op: Operation) => {
    setProblem(generateProblem(op));
    setAnswer('');
    setFeedback('none');
    inputRef.current?.focus();
  }, []);

  const changeOperation = (op: Operation) => {
    if (op === operation) return;
    if (timer.current) clearTimeout(timer.current);
    setScore(0);
    setNewRecord(false);
    router.setParams({ op });
    nextProblem(op);
  };

  const checkAnswer = () => {
    if (answer.trim() === '' || feedback === 'correct') return;

    if (parseInt(answer, 10) === problem.correctAnswer) {
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback('correct');
      // Le record est sauvegardé automatiquement dès qu'il est battu
      if (nextScore > record) {
        setRecord(nextScore);
        setNewRecord(true);
        saveRecord(operation, nextScore);
      }
      timer.current = setTimeout(() => nextProblem(operation), NEXT_PROBLEM_DELAY);
    } else {
      setFeedback('incorrect');
      inputRef.current?.focus();
    }
  };

  const onChangeAnswer = (text: string) => {
    // Chiffres uniquement (le clavier physique sur ordinateur accepte tout)
    setAnswer(text.replace(/[^0-9]/g, '').slice(0, 4));
    if (feedback === 'incorrect') setFeedback('none');
  };

  const canSubmit = answer !== '' && feedback !== 'correct';

  const modeSelector = (
    <View style={styles.segmented} accessibilityRole="radiogroup" accessibilityLabel="Opération">
      {OPERATIONS.map(({ op, symbol, label }) => {
        const selected = op === operation;
        return (
          <Pressable
            key={op}
            onPress={() => changeOperation(op)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={label}
            style={({ pressed }) => [
              styles.segment,
              selected && styles.segmentSelected,
              pressed && !selected && styles.segmentPressed,
            ]}
          >
            <Text style={[styles.segmentSymbol, selected && styles.segmentTextSelected]}>{symbol}</Text>
            <Text style={[styles.segmentLabel, selected && styles.segmentTextSelected]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const scoreboard = (
    <View style={[styles.scoreboard, isWide && styles.scoreboardWide]}>
      <View style={styles.stat}>
        <Text style={styles.statValue}>{score}</Text>
        <Text style={styles.statLabel}>Score</Text>
      </View>
      <View style={styles.stat}>
        <Text style={[styles.statValue, newRecord && styles.statHighlight]}>{record}</Text>
        <Text style={styles.statLabel}>{newRecord ? 'Nouveau record !' : 'Record'}</Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.scroll, isWide && styles.scrollWide]} keyboardShouldPersistTaps="handled">
        <View style={[styles.wrapper, isWide && styles.wrapperWide]}>
          <View style={isWide ? styles.mainWide : styles.main}>
            {!isWide && modeSelector}

            <Paper style={styles.sheet}>
              <Text
                style={[styles.equation, isWide && styles.equationWide]}
                accessibilityRole="header"
                accessibilityLabel={`${problem.num1} ${OPERATIONS.find((o) => o.op === operation)!.label} ${problem.num2}`}
              >
                {problem.num1} {symbolFor(operation)} {problem.num2} =
              </Text>

              <TextInput
                ref={inputRef}
                style={[
                  styles.input,
                  webNoOutline,
                  isWide && styles.inputWide,
                  feedback === 'correct' && styles.inputCorrect,
                  feedback === 'incorrect' && styles.inputWrong,
                ]}
                value={answer}
                onChangeText={onChangeAnswer}
                onSubmitEditing={checkAnswer}
                keyboardType="number-pad"
                inputMode="numeric"
                returnKeyType="done"
                blurOnSubmit={false}
                autoFocus
                maxLength={4}
                placeholder="?"
                placeholderTextColor={colors.rule}
                accessibilityLabel="Ta réponse"
              />

              <Text
                style={[
                  styles.feedback,
                  feedback === 'correct' && { color: colors.correct },
                  feedback === 'incorrect' && { color: colors.wrong },
                ]}
                accessibilityLiveRegion="polite"
              >
                {feedback === 'correct' && 'Juste !'}
                {feedback === 'incorrect' && 'Pas tout à fait. Réessaie.'}
                {feedback === 'none' && ' '}
              </Text>

              <Pressable
                onPress={checkAnswer}
                disabled={!canSubmit}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.submit,
                  !canSubmit && styles.submitDisabled,
                  pressed && styles.submitPressed,
                ]}
              >
                <Text style={styles.submitText}>Valider</Text>
              </Pressable>
              {isWide && <Text style={styles.kbdHint}>ou appuie sur Entrée</Text>}
            </Paper>

            {!isWide && scoreboard}
          </View>

          {isWide && (
            <View style={styles.side}>
              <Text style={styles.sideTitle}>Opération</Text>
              {modeSelector}
              {scoreboard}
              <Text style={styles.sideNote}>
                Changer d'opération remet le score à zéro. Chaque opération a son propre record.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.desk },
  scroll: { flexGrow: 1, padding: 16 },
  scrollWide: { justifyContent: 'center' },
  wrapper: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 16 },
  wrapperWide: { maxWidth: 980, flexDirection: 'row', alignItems: 'flex-start', gap: 40, padding: 24 },
  main: { gap: 16 },
  mainWide: { flex: 1.6 },
  side: { flex: 1, gap: 16, paddingTop: 8 },
  sideTitle: { fontFamily: fonts.ui, fontSize: 15, fontWeight: '700', color: colors.graphite },
  sideNote: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: colors.muted },

  // Sélecteur d'opération
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#DCE3EE',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 9,
  },
  segmentSelected: {
    backgroundColor: colors.paper,
    shadowColor: '#1F3A93',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  segmentPressed: { backgroundColor: 'rgba(255,255,255,0.5)' },
  segmentSymbol: { fontFamily: fonts.numbers, fontSize: 22, color: colors.muted, lineHeight: 26 },
  segmentLabel: { fontFamily: fonts.ui, fontSize: 12, color: colors.muted, marginTop: 2 },
  segmentTextSelected: { color: colors.ink, fontWeight: '700' },

  // Feuille et équation
  sheet: { alignItems: 'flex-start' },
  equation: {
    fontFamily: fonts.numbers,
    fontSize: 48,
    lineHeight: LINE_HEIGHT * 2,
    color: colors.ink,
    fontVariant: ['tabular-nums', 'lining-nums'],
    letterSpacing: -0.5,
  },
  equationWide: { fontSize: 80, lineHeight: LINE_HEIGHT * 3 },
  input: {
    fontFamily: fonts.numbers,
    fontSize: 44,
    height: LINE_HEIGHT * 2,
    width: '100%',
    maxWidth: 200,
    borderWidth: 0,
    color: colors.ink,
    fontVariant: ['tabular-nums', 'lining-nums'],
    borderBottomWidth: 3,
    borderBottomColor: colors.ink,
    paddingHorizontal: 8,
    textAlign: 'left',
  },
  inputWide: { fontSize: 64, height: LINE_HEIGHT * 3, maxWidth: 280 },
  inputCorrect: { borderBottomColor: colors.correct, color: colors.correct },
  inputWrong: { borderBottomColor: colors.wrong, color: colors.wrong },
  feedback: {
    fontFamily: fonts.ui,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: LINE_HEIGHT,
    marginTop: 4,
    color: colors.muted,
  },
  submit: {
    marginTop: LINE_HEIGHT / 2,
    backgroundColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  submitDisabled: { opacity: 0.35 },
  submitPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  submitText: { fontFamily: fonts.ui, fontSize: 18, fontWeight: '700', color: '#fff' },
  kbdHint: {
    fontFamily: fonts.ui,
    fontSize: 13,
    color: colors.muted,
    marginTop: 8,
    alignSelf: 'center',
  },

  // Score
  scoreboard: { flexDirection: 'row', gap: 12 },
  scoreboardWide: { flexDirection: 'column' },
  stat: {
    flex: 1,
    backgroundColor: colors.paper,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  statValue: {
    fontFamily: fonts.numbers,
    fontSize: 32,
    fontWeight: '700',
    color: colors.ink,
    fontVariant: ['tabular-nums', 'lining-nums'],
  },
  statHighlight: { backgroundColor: colors.highlight, paddingHorizontal: 6, borderRadius: 3 },
  statLabel: { fontFamily: fonts.ui, fontSize: 15, color: colors.muted },
});
