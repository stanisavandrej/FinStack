import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { getCourse, getLesson } from '../data/courses';
import { useUserStore } from '../store/userStore';
import { C, F, R, S } from '../theme/tokens';

function BackIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 5l-7 7 7 7" stroke={C.navy} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

const CORRECT_COLOR = '#2BA090';
const WRONG_COLOR   = '#D4A574';
const CORRECT_BG    = '#D6F5EF';
const WRONG_BG      = '#FAF0E6';

export default function QuizScreen({ navigation, route }) {
  const { courseId, lessonId } = route.params;
  const course  = getCourse(courseId);
  const lesson  = getLesson(courseId, lessonId);
  const questions = lesson?.quiz ?? [];

  const [qIndex,    setQIndex]    = useState(0);
  const [selected,  setSelected]  = useState(null);  // selected option index
  const [answered,  setAnswered]  = useState(false);
  const [score,     setScore]     = useState(0);
  const [answers,   setAnswers]   = useState([]); // { correct: bool }[]

  const awardQuizXp = useUserStore((s) => s.awardQuizXp);

  if (!course || !lesson || questions.length === 0) return null;

  const question    = questions[qIndex];
  const isCorrect   = selected === question.correct;
  const isLastQ     = qIndex === questions.length - 1;

  function handleSelect(optionIndex) {
    if (answered) return;
    setSelected(optionIndex);
    setAnswered(true);

    const correct = optionIndex === question.correct;
    if (correct) {
      awardQuizXp(20);
      setScore((s) => s + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setAnswers((a) => [...a, { correct }]);
  }

  function handleNext() {
    if (isLastQ) {
      navigation.replace('QuizResult', {
        courseId,
        lessonId,
        score,
        total: questions.length,
        answers,
      });
    } else {
      setQIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    }
  }

  function optionStyle(i) {
    if (!answered) return styles.optionDefault;
    if (i === question.correct) return styles.optionCorrect;
    if (i === selected) return styles.optionWrong;
    return styles.optionFaded;
  }

  function optionTextColor(i) {
    if (!answered) return C.navy;
    if (i === question.correct) return CORRECT_COLOR;
    if (i === selected) return WRONG_COLOR;
    return C.grey;
  }

  function optionBadge(i) {
    if (!answered) return null;
    if (i === question.correct) return <Text style={[styles.badge, { color: CORRECT_COLOR }]}>✓</Text>;
    if (i === selected)         return <Text style={[styles.badge, { color: WRONG_COLOR }]}>✗</Text>;
    return null;
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <BackIcon />
        </TouchableOpacity>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { flex: qIndex + 1, backgroundColor: course.color },
            ]}
          />
          <View style={{ flex: questions.length - qIndex - 1 }} />
        </View>
        <Text style={styles.counter}>{qIndex + 1}/{questions.length}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Course label ── */}
        <View style={[styles.coursePill, { backgroundColor: course.colorBg }]}>
          <Text style={[styles.coursePillTxt, { color: course.color }]}>
            {course.icon} Quiz · {lesson.title}
          </Text>
        </View>

        {/* ── Question ── */}
        <Text style={styles.question}>{question.question}</Text>

        {/* ── Options ── */}
        <View style={styles.options}>
          {question.options.map((opt, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.option, optionStyle(i)]}
              onPress={() => handleSelect(i)}
              activeOpacity={answered ? 1 : 0.8}
            >
              <View style={[styles.optionLetter,
                answered && i === question.correct && { backgroundColor: CORRECT_COLOR },
                answered && i === selected && i !== question.correct && { backgroundColor: WRONG_COLOR },
              ]}>
                <Text style={[styles.optionLetterTxt,
                  answered && (i === question.correct || i === selected) && { color: C.white },
                ]}>
                  {['A', 'B', 'C', 'D'][i]}
                </Text>
              </View>
              <Text style={[styles.optionTxt, { color: optionTextColor(i) }]}>{opt}</Text>
              {optionBadge(i)}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Explanation (shown after answering) ── */}
        {answered && (
          <View style={[styles.explanation, isCorrect ? styles.explanationCorrect : styles.explanationWrong]}>
            <Text style={[styles.explanationLabel, { color: isCorrect ? CORRECT_COLOR : WRONG_COLOR }]}>
              {isCorrect ? '✓ Bonne réponse !' : '✗ Pas tout à fait...'}
            </Text>
            <Text style={styles.explanationTxt}>{question.explanation}</Text>
            {isCorrect && (
              <View style={styles.xpEarned}>
                <Text style={styles.xpEarnedTxt}>+20 XP</Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: S.xl }} />
      </ScrollView>

      {/* ── Next button (shown after answering) ── */}
      {answered && (
        <View style={styles.nextWrap}>
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: course.color }]}
            onPress={handleNext}
            activeOpacity={0.85}
          >
            <Text style={styles.nextBtnTxt}>
              {isLastQ ? 'Voir mes résultats' : 'Question suivante'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: S.lg, paddingTop: S.sm },

  // ── Top bar ──
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: S.lg,
    paddingVertical: S.sm,
    gap: S.sm,
  },
  backBtn: {
    width: 40, height: 40,
    borderRadius: R.md,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1, height: 6,
    backgroundColor: C.track,
    borderRadius: R.pill,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  progressFill: { borderRadius: R.pill },
  counter:      { fontFamily: F.mono, fontSize: 12, color: C.grey, width: 32, textAlign: 'right' },

  // ── Course pill ──
  coursePill:    { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: R.pill, marginBottom: S.lg },
  coursePillTxt: { fontFamily: F.semi, fontSize: 11 },

  // ── Question ──
  question: {
    fontFamily: F.h,
    fontSize: 22,
    color: C.navy,
    letterSpacing: -0.3,
    lineHeight: 30,
    marginBottom: S.lg,
  },

  // ── Options ──
  options:       { gap: S.sm, marginBottom: S.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: R.lg,
    borderWidth: 1.5,
    padding: S.md,
    gap: S.sm,
  },
  optionDefault: { backgroundColor: C.white, borderColor: C.border },
  optionCorrect: { backgroundColor: CORRECT_BG, borderColor: CORRECT_COLOR },
  optionWrong:   { backgroundColor: WRONG_BG,   borderColor: WRONG_COLOR },
  optionFaded:   { backgroundColor: C.white, borderColor: C.track, opacity: 0.5 },

  optionLetter: {
    width: 30, height: 30,
    borderRadius: 15,
    backgroundColor: C.track,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  optionLetterTxt: { fontFamily: F.semi, fontSize: 13, color: C.navy },
  optionTxt:       { fontFamily: F.body, fontSize: 14, flex: 1, lineHeight: 20 },
  badge:           { fontFamily: F.semi, fontSize: 16, flexShrink: 0 },

  // ── Explanation ──
  explanation: {
    borderRadius: R.lg,
    borderWidth: 1.5,
    padding: S.md,
    gap: 8,
  },
  explanationCorrect: { backgroundColor: CORRECT_BG, borderColor: CORRECT_COLOR },
  explanationWrong:   { backgroundColor: WRONG_BG,   borderColor: WRONG_COLOR },
  explanationLabel:   { fontFamily: F.semi, fontSize: 14 },
  explanationTxt:     { fontFamily: F.body, fontSize: 13, color: C.navy, lineHeight: 19, opacity: 0.85 },
  xpEarned:           { alignSelf: 'flex-start', backgroundColor: CORRECT_COLOR, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 3 },
  xpEarnedTxt:        { fontFamily: F.mono, fontSize: 11, color: C.white },

  // ── Next button ──
  nextWrap: { paddingHorizontal: S.lg, paddingBottom: S.lg, paddingTop: S.sm },
  nextBtn: {
    height: 54,
    borderRadius: R.pill,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  nextBtnTxt: { fontFamily: F.semi, fontSize: 15, color: C.white },
});
