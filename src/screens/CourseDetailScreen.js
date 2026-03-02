import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { getCourse } from '../data/courses';
import { useUserStore } from '../store/userStore';
import { ProgressBar } from '../components/shared';
import { C, F, R, S } from '../theme/tokens';

function BackIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 5l-7 7 7 7" stroke={C.navy} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

function CheckIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M20 6L9 17l-5-5" stroke={C.white} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

function LockIcon({ color }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z" stroke={color} strokeWidth="1.5"/>
      <Path d="M7 11V7a5 5 0 0110 0v4" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </Svg>
  );
}

export default function CourseDetailScreen({ navigation, route }) {
  const { courseId } = route.params;
  const course       = getCourse(courseId);

  const completedLessons = useUserStore((s) => s.completedLessons);
  const courseProgress   = useUserStore((s) => s.courseProgress);

  if (!course) return null;

  const pct = courseProgress(courseId);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: course.colorBg }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <BackIcon />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerIcon}>{course.icon}</Text>
          <Text style={styles.headerTitle}>{course.title}</Text>
          <Text style={styles.headerDesc}>{course.description}</Text>
        </View>
      </View>

      {/* Progress summary */}
      <View style={styles.progressCard}>
        <View style={styles.progressRow}>
          <Text style={styles.progressLabel}>Progression</Text>
          <Text style={[styles.progressPct, { color: course.color }]}>{pct}%</Text>
        </View>
        <ProgressBar pct={pct} />
        <Text style={styles.progressSub}>
          {completedLessons.filter((id) => course.lessons.some((l) => l.id === id)).length}
          {' / '}{course.lessons.length} leçons complétées
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Leçons</Text>

        {course.lessons.map((lesson, index) => {
          const done    = completedLessons.includes(lesson.id);
          // First lesson always unlocked; subsequent unlocked if previous is done
          const prevDone = index === 0 || completedLessons.includes(course.lessons[index - 1].id);
          const locked  = !prevDone && !done;

          return (
            <TouchableOpacity
              key={lesson.id}
              style={[styles.lessonCard, done && styles.lessonDone, locked && styles.lessonLocked]}
              activeOpacity={locked ? 1 : 0.8}
              onPress={() => {
                if (locked) return;
                navigation.navigate('Lesson', {
                  courseId,
                  lessonId: lesson.id,
                });
              }}
            >
              {/* Number / status indicator */}
              <View style={[
                styles.lessonNum,
                done   && { backgroundColor: course.color },
                locked && { backgroundColor: C.track },
              ]}>
                {done
                  ? <CheckIcon />
                  : <Text style={[styles.lessonNumTxt, locked && { color: C.grey }]}>
                      {index + 1}
                    </Text>
                }
              </View>

              {/* Text */}
              <View style={styles.lessonText}>
                <Text style={[styles.lessonTitle, locked && styles.lockedText]}>
                  {lesson.title}
                </Text>
                <Text style={styles.lessonDuration}>{lesson.duration} · {lesson.cards.length} cartes · {lesson.quiz.length} questions</Text>
              </View>

              {/* Lock icon */}
              {locked && (
                <View style={styles.lockWrap}>
                  <LockIcon color={C.grey} />
                </View>
              )}

              {/* XP badge for not-yet-done lessons */}
              {!done && !locked && (
                <View style={[styles.xpBadge, { backgroundColor: course.colorBg }]}>
                  <Text style={[styles.xpBadgeTxt, { color: course.color }]}>+50 XP</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <View style={{ height: S.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // ── Header ──
  header: {
    paddingTop: S.sm,
    paddingBottom: S.lg,
    paddingHorizontal: S.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: R.md,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: S.md,
  },
  headerContent: { alignItems: 'flex-start' },
  headerIcon:    { fontSize: 40, marginBottom: S.sm },
  headerTitle:   { fontFamily: F.h, fontSize: 26, color: C.navy, letterSpacing: -0.5, marginBottom: 6 },
  headerDesc:    { fontFamily: F.body, fontSize: 13, color: C.grey, lineHeight: 19 },

  // ── Progress card ──
  progressCard: {
    marginHorizontal: S.lg,
    marginTop: S.md,
    marginBottom: S.sm,
    backgroundColor: C.white,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.md,
  },
  progressRow:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel:{ fontFamily: F.semi, fontSize: 13, color: C.navy },
  progressPct:  { fontFamily: F.mono, fontSize: 13 },
  progressSub:  { fontFamily: F.body, fontSize: 11, color: C.grey, marginTop: 6 },

  // ── Lessons list ──
  scroll:       { paddingHorizontal: S.lg, paddingTop: S.sm },
  sectionTitle: { fontFamily: F.semi, fontSize: 15, color: C.navy, marginBottom: S.sm },

  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.md,
    marginBottom: S.sm,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  lessonDone:   { borderColor: C.teal, backgroundColor: '#F5FFFE' },
  lessonLocked: { opacity: 0.55 },

  lessonNum: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.tealBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: S.md,
    flexShrink: 0,
  },
  lessonNumTxt:  { fontFamily: F.semi, fontSize: 14, color: C.teal },

  lessonText:    { flex: 1 },
  lessonTitle:   { fontFamily: F.semi, fontSize: 14, color: C.navy, marginBottom: 3 },
  lockedText:    { color: C.grey },
  lessonDuration:{ fontFamily: F.body, fontSize: 11, color: C.grey },

  lockWrap:  { marginLeft: S.sm },
  xpBadge:   { paddingHorizontal: 8, paddingVertical: 3, borderRadius: R.pill, marginLeft: S.sm },
  xpBadgeTxt:{ fontFamily: F.mono, fontSize: 10 },
});
