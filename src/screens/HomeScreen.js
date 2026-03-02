import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COURSES } from '../data/courses';

const PIG_IMG = require('../../assets/images/general/pig.png');
import { useUserStore } from '../store/userStore';
import AppTutorial from '../components/AppTutorial';
import { Card, IcoBell, ProgressBar } from '../components/shared';
import { C, F, R, S } from '../theme/tokens';
import RewardModal from './RewardModal';

const W         = Dimensions.get('window').width;
const COURSE_W  = (W - S.lg * 2 - S.md) / 2;

// ─── XP level name ────────────────────────────────────────────
function xpLevel(xp) {
  if (xp < 200)   return { name: 'Débutant',   next: 200 };
  if (xp < 500)   return { name: 'Apprenti',   next: 500 };
  if (xp < 1000)  return { name: 'Étudiant',   next: 1000 };
  if (xp < 2000)  return { name: 'Initié',     next: 2000 };
  if (xp < 3500)  return { name: 'Expert',     next: 3500 };
  return               { name: 'Maître',    next: null };
}

// ─── Course card ──────────────────────────────────────────────
function CourseCard({ course, pct, style, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82}>
      <Card style={[styles.courseCard, style]}>
        <View style={styles.courseTopRow}>
          <View style={[styles.courseIcon, { backgroundColor: course.colorBg }]}>
            <Text style={styles.courseIconEmoji}>{course.icon}</Text>
          </View>
          {pct === 100 && (
            <View style={[styles.doneBadge, { backgroundColor: course.color }]}>
              <Text style={styles.doneBadgeTxt}>✓</Text>
            </View>
          )}
        </View>
        <Text style={styles.courseName}>{course.title}</Text>
        <ProgressBar pct={pct} style={styles.courseBar} />
        <Text style={styles.courseLesson}>{pct}% complété</Text>
      </Card>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const navigation      = useNavigation();
  const [modal, setModal] = useState(false);

  const xp               = useUserStore((s) => s.xp);
  const streak           = useUserStore((s) => s.streak);
  const userName         = useUserStore((s) => s.userName);
  const courseProgress   = useUserStore((s) => s.courseProgress);
  const completedCourses = useUserStore((s) => s.completedCourses);
  const tutorialSeen     = useUserStore((s) => s.tutorialSeen);
  const markTutorialSeen = useUserStore((s) => s.markTutorialSeen);

  const level = xpLevel(xp);
  const levelPct = level.next
    ? Math.round((xp / level.next) * 100)
    : 100;

  // Show active or recently started courses on home (max 4)
  const activeCourses = COURSES.filter((c) => {
    const pct = courseProgress(c.id);
    return pct > 0 && pct < 100;
  }).slice(0, 4);

  // All courses for "see all"
  const allCourses = COURSES;

  // Show milestone modal when first course is done
  const firstCourseDone = completedCourses.length >= 1;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bonjour, {userName} !</Text>
            <Text style={styles.tagline}>Votre ami financier de confiance.</Text>
          </View>
          <View style={styles.headerRight}>
            {streak > 0 && (
              <View style={styles.streakBadge}>
                <Text style={styles.streakTxt}>🔥 {streak}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.bellBtn}>
              <IcoBell color={C.navy} size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── XP Card ── */}
        <View style={styles.xpCard}>
          <View style={styles.xpLeft}>
            <Text style={styles.xpLabel}>XP · {level.name}</Text>
            <Text style={styles.xpTotal}>{xp.toLocaleString('fr-FR')} XP</Text>
            {level.next && (
              <>
                <ProgressBar pct={levelPct} style={styles.xpBar} />
                <Text style={styles.xpNext}>
                  Prochain niveau : {level.next.toLocaleString('fr-FR')} XP
                </Text>
              </>
            )}
          </View>
          <View style={styles.xpRight}>
            <Image source={PIG_IMG} style={styles.pigImg} contentFit="contain" />
          </View>
        </View>

        {/* ── Active courses ── */}
        {activeCourses.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>En cours</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Courses', { screen: 'CoursesList' })}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.courseGrid}>
              {activeCourses.slice(0, 2).map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  pct={courseProgress(course.id)}
                  style={{ width: COURSE_W }}
                  onPress={() => navigation.navigate('Courses', {
                    screen: 'CourseDetail',
                    params: { courseId: course.id },
                  })}
                />
              ))}
            </View>
            {activeCourses.slice(2).map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                pct={courseProgress(course.id)}
                style={styles.fullCourse}
                onPress={() => navigation.navigate('Courses', {
                  screen: 'CourseDetail',
                  params: { courseId: course.id },
                })}
              />
            ))}
          </>
        )}

        {/* ── Start learning (no active courses) ── */}
        {activeCourses.length === 0 && (
          <>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Commencer</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Courses', { screen: 'CoursesList' })}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.courseGrid}>
              {allCourses.slice(0, 2).map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  pct={courseProgress(course.id)}
                  style={{ width: COURSE_W }}
                  onPress={() => navigation.navigate('Courses', {
                    screen: 'CourseDetail',
                    params: { courseId: course.id },
                  })}
                />
              ))}
            </View>
          </>
        )}

        {/* ── Milestone button ── */}
        {firstCourseDone && (
          <TouchableOpacity
            style={styles.milestoneBtn}
            onPress={() => setModal(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.milestoneTxt}>🎯  Réclamez votre récompense de jalon</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: S.xl }} />
      </ScrollView>

      <RewardModal
        visible={modal}
        onClose={() => setModal(false)}
        onClaim={() => setModal(false)}
        courseName={completedCourses.length > 0
          ? COURSES.find((c) => c.id === completedCourses[0])?.title
          : null}
      />

      <AppTutorial
        visible={!tutorialSeen}
        onDone={markTutorialSeen}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: S.lg, paddingTop: S.md },

  // ── Header ──
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: S.lg,
  },
  greeting: {
    fontFamily: F.h,
    fontSize: 28,
    color: C.navy,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  tagline: {
    fontFamily: F.body,
    fontStyle: 'italic',
    fontSize: 13,
    color: C.grey,
    marginTop: 3,
  },
  headerRight:  { flexDirection: 'row', alignItems: 'center', gap: S.sm, marginTop: 4 },
  streakBadge:  {
    backgroundColor: '#FEFADC',
    borderRadius: R.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: C.amber,
  },
  streakTxt: { fontFamily: F.semi, fontSize: 13, color: '#9A6800' },
  bellBtn: {
    width: 42, height: 42,
    borderRadius: 21,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  // ── XP Card ──
  xpCard: {
    backgroundColor: C.navy,
    borderRadius: R.xl,
    padding: S.md,
    flexDirection: 'row',
    marginBottom: S.lg,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 10,
    overflow: 'hidden',
    minHeight: 120,
  },
  xpLeft:  { flex: 1, justifyContent: 'center', gap: 6 },
  xpLabel: { fontFamily: F.mono, fontSize: 11, color: 'rgba(255,255,255,0.45)', letterSpacing: 1.5 },
  xpTotal: { fontFamily: F.h, fontSize: 28, color: C.white, letterSpacing: -0.5 },
  xpBar:   { marginTop: 2 },
  xpNext:  { fontFamily: F.body, fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 2 },
  xpRight: { alignItems: 'flex-end', justifyContent: 'center' },
  pigImg:  { width: 90, height: 90 },

  // ── Section header ──
  sectionRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: S.sm },
  sectionTitle: { fontFamily: F.semi, fontSize: 16, color: C.navy },
  seeAll:       { fontFamily: F.semi, fontSize: 13, color: C.teal },

  // ── Course cards ──
  courseGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: S.sm, gap: S.sm },
  courseCard: { marginBottom: S.sm },
  fullCourse: { alignSelf: 'stretch', marginBottom: S.sm },

  courseTopRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: S.sm },
  courseIcon:      { width: 36, height: 36, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  courseIconEmoji: { fontSize: 18 },
  doneBadge:       { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  doneBadgeTxt:    { fontFamily: F.semi, fontSize: 11, color: C.white },

  courseName:   { fontFamily: F.semi, fontSize: 13, color: C.navy, lineHeight: 18, marginBottom: 2 },
  courseBar:    { marginTop: S.sm, marginBottom: S.sm },
  courseLesson: { fontFamily: F.body, fontSize: 11, color: C.grey },

  // ── Milestone button ──
  milestoneBtn: {
    marginTop: S.md,
    backgroundColor: C.tealBg,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.teal,
    padding: S.md,
    alignItems: 'center',
  },
  milestoneTxt: { fontFamily: F.semi, fontSize: 14, color: C.teal },
});
