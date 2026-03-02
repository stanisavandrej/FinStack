import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CelebrationModal from '../components/CelebrationModal';
import { getCourse, getLesson } from '../data/courses';
import { useUserStore } from '../store/userStore';
import { C, F, R, S } from '../theme/tokens';

function ScoreRing({ score, total, color }) {
  const pct = total > 0 ? score / total : 0;
  const emoji = pct === 1 ? '🏆' : pct >= 0.6 ? '👍' : '📚';
  return (
    <View style={[styles.ring, { borderColor: color }]}>
      <Text style={styles.ringEmoji}>{emoji}</Text>
      <Text style={[styles.ringScore, { color }]}>{score}/{total}</Text>
      <Text style={styles.ringLabel}>bonnes réponses</Text>
    </View>
  );
}

export default function QuizResultScreen({ navigation, route }) {
  const { courseId, lessonId, score, total, answers } = route.params;
  const course      = getCourse(courseId);
  const lesson      = getLesson(courseId, lessonId);
  const completedCourses = useUserStore((s) => s.completedCourses);

  // Celebration modal shows first, user dismisses to see full results
  const [celebrating, setCelebrating] = useState(true);

  if (!course || !lesson) return null;

  const xpFromQuiz    = answers.filter((a) => a.correct).length * 20;
  const xpFromLesson  = 50;
  const totalXp       = xpFromLesson + xpFromQuiz;
  const pct           = total > 0 ? score / total : 0;
  const courseDone    = completedCourses.includes(courseId);

  const message = pct === 1
    ? 'Parfait ! Score parfait !'
    : pct >= 0.6
    ? 'Bien joué ! Vous avez bien assimilé la leçon.'
    : 'Continuez ! La pratique mène à la perfection.';

  // Find next lesson
  const lessonIndex = course.lessons.findIndex((l) => l.id === lessonId);
  const nextLesson  = course.lessons[lessonIndex + 1] || null;

  return (
    <>
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {/* Header */}
        <View style={[styles.headerBg, { backgroundColor: course.colorBg }]}>
          <Text style={styles.lessonName}>{lesson.title}</Text>
          <Text style={[styles.courseTag, { color: course.color }]}>{course.icon} {course.title}</Text>
        </View>

        {/* Score ring */}
        <View style={styles.ringWrap}>
          <ScoreRing score={score} total={total} color={course.color} />
        </View>

        {/* Message */}
        <Text style={styles.message}>{message}</Text>

        {/* XP earned breakdown */}
        <View style={[styles.xpCard, { borderColor: course.color + '40' }]}>
          <Text style={styles.xpCardTitle}>XP gagnés cette leçon</Text>
          <View style={styles.xpRow}>
            <Text style={styles.xpRowLabel}>📖 Leçon lue</Text>
            <Text style={[styles.xpRowVal, { color: course.color }]}>+{xpFromLesson} XP</Text>
          </View>
          <View style={styles.xpRow}>
            <Text style={styles.xpRowLabel}>✓ Quiz ({score}/{total} correct)</Text>
            <Text style={[styles.xpRowVal, { color: course.color }]}>+{xpFromQuiz} XP</Text>
          </View>
          <View style={[styles.xpRow, styles.xpTotal]}>
            <Text style={styles.xpTotalLabel}>Total</Text>
            <Text style={[styles.xpTotalVal, { color: course.color }]}>+{totalXp} XP</Text>
          </View>
        </View>

        {/* Course completed banner */}
        {courseDone && (
          <View style={[styles.completedBanner, { backgroundColor: course.colorBg, borderColor: course.color }]}>
            <Text style={styles.completedEmoji}>🏅</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.completedTitle, { color: course.color }]}>Cours terminé !</Text>
              <Text style={styles.completedSub}>+200 XP bonus · Badge {course.title} débloqué</Text>
            </View>
          </View>
        )}
      </View>

      {/* Buttons */}
      <View style={styles.btnRow}>
        {nextLesson && !courseDone && (
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: course.color }]}
            onPress={() => navigation.replace('Lesson', { courseId, lessonId: nextLesson.id })}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnTxt}>Leçon suivante →</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.secondaryBtn, nextLesson && !courseDone && { flex: undefined, width: 52 }]}
          onPress={() => navigation.navigate('CourseDetail', { courseId })}
          activeOpacity={0.8}
        >
          <Text style={styles.secondaryBtnTxt}>
            {nextLesson && !courseDone ? '⋮' : 'Retour au cours'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>

    {/* ── Celebration modal — appears first, then user taps through ── */}
    <CelebrationModal
      visible={celebrating}
      score={score}
      total={total}
      xpEarned={totalXp}
      lessonTitle={lesson.title}
      courseColor={course.color}
      onContinue={() => setCelebrating(false)}
    />
    </>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  content: { flex: 1, paddingBottom: S.md },

  headerBg: {
    paddingHorizontal: S.lg,
    paddingTop: S.lg,
    paddingBottom: 60,
  },
  lessonName: {
    fontFamily: F.h,
    fontSize: 24,
    color: C.navy,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  courseTag: { fontFamily: F.semi, fontSize: 13 },

  ringWrap: {
    alignItems: 'center',
    marginTop: -50,
    marginBottom: S.md,
  },
  ring: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 5,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    gap: 2,
  },
  ringEmoji: { fontSize: 32 },
  ringScore: { fontFamily: F.h, fontSize: 24 },
  ringLabel: { fontFamily: F.body, fontSize: 11, color: C.grey },

  message: {
    fontFamily: F.semi,
    fontSize: 15,
    color: C.navy,
    textAlign: 'center',
    paddingHorizontal: S.lg,
    marginBottom: S.md,
    lineHeight: 22,
  },

  xpCard: {
    marginHorizontal: S.lg,
    borderRadius: R.lg,
    borderWidth: 1.5,
    backgroundColor: C.white,
    padding: S.md,
    gap: S.sm,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  xpCardTitle:  { fontFamily: F.semi, fontSize: 13, color: C.navy, marginBottom: 4 },
  xpRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpRowLabel:   { fontFamily: F.body, fontSize: 13, color: C.grey },
  xpRowVal:     { fontFamily: F.mono, fontSize: 13 },
  xpTotal:      { borderTopWidth: 1, borderTopColor: C.border, paddingTop: S.sm, marginTop: S.xs },
  xpTotalLabel: { fontFamily: F.semi, fontSize: 13, color: C.navy },
  xpTotalVal:   { fontFamily: F.mono, fontSize: 15 },

  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: S.lg,
    marginTop: S.md,
    borderRadius: R.lg,
    borderWidth: 1.5,
    padding: S.md,
    gap: S.sm,
  },
  completedEmoji: { fontSize: 32 },
  completedTitle: { fontFamily: F.semi, fontSize: 15, marginBottom: 2 },
  completedSub:   { fontFamily: F.body, fontSize: 12, color: C.grey },

  btnRow: {
    flexDirection: 'row',
    gap: S.sm,
    paddingHorizontal: S.lg,
    paddingBottom: S.lg,
  },
  primaryBtn: {
    flex: 1,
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
  primaryBtnTxt:   { fontFamily: F.semi, fontSize: 15, color: C.white },
  secondaryBtn: {
    flex: 1,
    height: 54,
    borderRadius: R.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  secondaryBtnTxt: { fontFamily: F.semi, fontSize: 15, color: C.navy },
});
