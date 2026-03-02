import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { LEVELS, getCourseTitleById } from '../data/levels';
import { useUserStore } from '../store/userStore';
import { ProgressBar } from '../components/shared';
import { C, F, R, S } from '../theme/tokens';

function LockIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z"
        stroke={C.grey}
        strokeWidth="1.8"
      />
      <Path
        d="M7 11V7a5 5 0 0110 0v4"
        stroke={C.grey}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

// ─── Level tab button ─────────────────────────────────────────
function LevelTab({ level, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.tab, active && { borderBottomColor: level.color, borderBottomWidth: 2.5 }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text style={styles.tabIcon}>{level.icon}</Text>
      <Text style={[styles.tabLabel, active && { color: level.color, fontFamily: F.semi }]}>
        {level.title}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Single course card ───────────────────────────────────────
function CourseCard({ course, locked, prereqTitle, pct, done, started, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.card, locked && styles.cardLocked]}
      activeOpacity={locked ? 0.6 : 0.82}
      onPress={onPress}
    >
      {/* Icon + status badge */}
      <View style={styles.cardTop}>
        <View style={[styles.iconWrap, { backgroundColor: locked ? C.track : course.colorBg }]}>
          {locked
            ? <LockIcon />
            : <Text style={styles.icon}>{course.icon}</Text>
          }
        </View>

        {done && (
          <View style={[styles.badge, { backgroundColor: course.color }]}>
            <Text style={styles.badgeTxt}>✓ Terminé</Text>
          </View>
        )}
        {!done && started && !locked && (
          <View style={[styles.badge, { borderWidth: 1, borderColor: course.color, backgroundColor: course.colorBg }]}>
            <Text style={[styles.badgeTxt, { color: course.color }]}>En cours</Text>
          </View>
        )}
        {locked && (
          <View style={styles.lockedBadge}>
            <Text style={styles.lockedBadgeTxt}>🔒 Verrouillé</Text>
          </View>
        )}
      </View>

      {/* Title + description */}
      <Text style={[styles.title, locked && styles.textMuted]}>{course.title}</Text>
      <Text style={[styles.desc, locked && styles.textMuted]} numberOfLines={2}>
        {course.description}
      </Text>

      {/* Prerequisite hint */}
      {locked && prereqTitle && (
        <View style={styles.prereqHint}>
          <Text style={styles.prereqTxt}>Terminer d'abord : {prereqTitle}</Text>
        </View>
      )}

      {/* Progress (only when not locked) */}
      {!locked && (
        <View style={styles.footer}>
          <ProgressBar pct={pct} style={styles.bar} />
          <View style={styles.footerRow}>
            <Text style={styles.lessonCount}>
              {course.lessons.length} leçon{course.lessons.length !== 1 ? 's' : ''}
            </Text>
            <Text style={[styles.pctTxt, { color: course.color }]}>{pct}%</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Empty / coming-soon state ────────────────────────────────
function ComingSoon({ level }) {
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: level.colorBg }]}>
        <Text style={styles.emptyEmoji}>{level.icon}</Text>
      </View>
      <Text style={styles.emptyTitle}>Bientôt disponible</Text>
      <Text style={styles.emptySub}>
        Le niveau {level.title} sera disponible après avoir maîtrisé le niveau Débutant.
      </Text>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────
export default function CoursesScreen({ navigation }) {
  const [activeLevel, setActiveLevel] = useState(0);

  const courseProgress   = useUserStore((s) => s.courseProgress);
  const completedCourses = useUserStore((s) => s.completedCourses);
  const isUnlocked       = useUserStore((s) => s.isUnlocked);

  const level = LEVELS[activeLevel];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.heading}>Parcours</Text>
        <Text style={styles.sub}>Progressez à votre rythme</Text>
      </View>

      {/* ── Level tabs ── */}
      <View style={styles.tabRow}>
        {LEVELS.map((lv, i) => (
          <LevelTab
            key={lv.id}
            level={lv}
            active={activeLevel === i}
            onPress={() => setActiveLevel(i)}
          />
        ))}
      </View>

      {/* ── Level subtitle ── */}
      <View style={[styles.levelBanner, { backgroundColor: level.colorBg }]}>
        <Text style={[styles.levelSubtitle, { color: level.color }]}>
          {level.subtitle}
        </Text>
        <Text style={styles.levelCount}>
          {level.courses.length} cours
        </Text>
      </View>

      {/* ── Course list ── */}
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {level.courses.length === 0 ? (
          <ComingSoon level={level} />
        ) : (
          level.courses.map((course) => {
            const unlocked   = isUnlocked(course.id);
            const pct        = courseProgress(course.id);
            const done       = completedCourses.includes(course.id);
            const started    = pct > 0;

            // Build a human-readable prerequisite label
            const prereqTitle = !unlocked && course.prerequisites?.length
              ? getCourseTitleById(course.prerequisites[course.prerequisites.length - 1])
              : null;

            return (
              <CourseCard
                key={course.id}
                course={course}
                locked={!unlocked}
                prereqTitle={prereqTitle}
                pct={pct}
                done={done}
                started={started}
                onPress={() => {
                  if (!unlocked) return;
                  navigation.navigate('CourseDetail', { courseId: course.id });
                }}
              />
            );
          })
        )}

        <View style={{ height: S.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: C.bg },

  // ── Header ──
  header: {
    paddingHorizontal: S.lg,
    paddingTop: S.md,
    paddingBottom: S.sm,
  },
  heading: {
    fontFamily: F.h,
    fontSize: 30,
    color: C.navy,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  sub: {
    fontFamily: F.body,
    fontSize: 14,
    color: C.grey,
  },

  // ── Level tabs ──
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.white,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: S.sm,
    gap: 5,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabIcon:  { fontSize: 13 },
  tabLabel: { fontFamily: F.body, fontSize: 12, color: C.grey },

  // ── Level banner ──
  levelBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: S.lg,
    paddingVertical: 10,
  },
  levelSubtitle: { fontFamily: F.semi, fontSize: 12, flex: 1 },
  levelCount:    { fontFamily: F.mono, fontSize: 11, color: C.grey },

  // ── Scroll ──
  scroll: { paddingHorizontal: S.lg, paddingTop: S.md },

  // ── Course card ──
  card: {
    backgroundColor: C.white,
    borderRadius: R.xl,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.lg,
    marginBottom: S.md,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  cardLocked: {
    backgroundColor: '#FAFAFA',
    borderColor: C.track,
    shadowOpacity: 0,
    elevation: 0,
  },

  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: S.md,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: R.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 26 },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.pill,
  },
  badgeTxt: { fontFamily: F.semi, fontSize: 11, color: C.white },

  lockedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.pill,
    backgroundColor: C.track,
  },
  lockedBadgeTxt: { fontFamily: F.semi, fontSize: 11, color: C.grey },

  title:    { fontFamily: F.semi, fontSize: 17, color: C.navy, marginBottom: 6 },
  desc:     { fontFamily: F.body, fontSize: 13, color: C.grey, lineHeight: 19, marginBottom: S.md },
  textMuted: { color: C.grey, opacity: 0.6 },

  prereqHint: {
    backgroundColor: C.track,
    borderRadius: R.md,
    paddingHorizontal: S.sm,
    paddingVertical: 6,
    marginTop: -S.xs,
    alignSelf: 'flex-start',
  },
  prereqTxt: { fontFamily: F.semi, fontSize: 11, color: C.grey },

  footer:      { gap: 6, marginTop: S.xs },
  bar:         {},
  footerRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lessonCount: { fontFamily: F.body, fontSize: 12, color: C.grey },
  pctTxt:      { fontFamily: F.mono, fontSize: 12 },

  // ── Empty / coming soon ──
  empty: {
    alignItems: 'center',
    paddingVertical: S.xl,
    gap: S.md,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyEmoji:  { fontSize: 36 },
  emptyTitle:  { fontFamily: F.semi, fontSize: 18, color: C.navy },
  emptySub:    { fontFamily: F.body, fontSize: 14, color: C.grey, textAlign: 'center', lineHeight: 21, paddingHorizontal: S.lg },
});
