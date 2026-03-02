import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COURSES } from '../data/courses';
import { useUserStore } from '../store/userStore';
import { ProgressBar } from '../components/shared';
import { C, F, R, S } from '../theme/tokens';

function xpLevel(xp) {
  if (xp < 200)  return { name: 'Débutant',  next: 200,  icon: '🌱' };
  if (xp < 500)  return { name: 'Apprenti',  next: 500,  icon: '📖' };
  if (xp < 1000) return { name: 'Étudiant',  next: 1000, icon: '🎓' };
  if (xp < 2000) return { name: 'Initié',    next: 2000, icon: '💡' };
  if (xp < 3500) return { name: 'Expert',    next: 3500, icon: '🏆' };
  return              { name: 'Maître',   next: null, icon: '⭐' };
}

function StatBox({ label, value, sub }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {sub && <Text style={styles.statSub}>{sub}</Text>}
    </View>
  );
}

export default function ProfileScreen() {
  const xp             = useUserStore((s) => s.xp);
  const streak         = useUserStore((s) => s.streak);
  const userName       = useUserStore((s) => s.userName);
  const completedLessons  = useUserStore((s) => s.completedLessons);
  const completedCourses  = useUserStore((s) => s.completedCourses);
  const badges            = useUserStore((s) => s.badges);
  const courseProgress    = useUserStore((s) => s.courseProgress);
  const reset             = useUserStore((s) => s.reset);

  const level    = xpLevel(xp);
  const levelPct = level.next ? Math.round((xp / level.next) * 100) : 100;
  const totalLessons = COURSES.reduce((acc, c) => acc + c.lessons.length, 0);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Avatar + name ── */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTxt}>{userName?.charAt(0)?.toUpperCase() ?? 'A'}</Text>
          </View>
          <Text style={styles.userName}>{userName}</Text>
          <View style={styles.levelPill}>
            <Text style={styles.levelPillTxt}>{level.icon} {level.name}</Text>
          </View>
        </View>

        {/* ── XP progress ── */}
        <View style={styles.xpCard}>
          <View style={styles.xpTopRow}>
            <Text style={styles.xpCardLabel}>XP Total</Text>
            <Text style={styles.xpCardValue}>{xp.toLocaleString('fr-FR')} XP</Text>
          </View>
          <ProgressBar pct={levelPct} />
          {level.next ? (
            <Text style={styles.xpSub}>
              {(level.next - xp).toLocaleString('fr-FR')} XP jusqu\'au niveau suivant
            </Text>
          ) : (
            <Text style={styles.xpSub}>Niveau maximum atteint !</Text>
          )}
        </View>

        {/* ── Stats row ── */}
        <View style={styles.statsRow}>
          <StatBox label="Séries" value={streak > 0 ? `🔥 ${streak}` : '—'} sub="jours" />
          <StatBox label="Leçons" value={completedLessons.length} sub={`/ ${totalLessons}`} />
          <StatBox label="Cours" value={completedCourses.length} sub={`/ ${COURSES.length}`} />
        </View>

        {/* ── Badges ── */}
        <Text style={styles.sectionTitle}>Badges</Text>
        <View style={styles.badgesGrid}>
          {COURSES.map((course) => {
            const earned = badges.includes(course.id);
            return (
              <View
                key={course.id}
                style={[styles.badgeCard, earned && { borderColor: course.color, backgroundColor: course.colorBg }]}
              >
                <Text style={[styles.badgeEmoji, !earned && styles.badgeLocked]}>
                  {earned ? course.icon : '🔒'}
                </Text>
                <Text style={[styles.badgeName, !earned && styles.badgeLockedTxt]}>
                  {course.title}
                </Text>
                {earned && (
                  <View style={[styles.badgeEarnedDot, { backgroundColor: course.color }]} />
                )}
              </View>
            );
          })}
        </View>

        {/* ── Course progress ── */}
        <Text style={styles.sectionTitle}>Progression par cours</Text>
        <View style={styles.progressList}>
          {COURSES.map((course) => {
            const pct = courseProgress(course.id);
            return (
              <View key={course.id} style={styles.progressRow}>
                <Text style={styles.progressIcon}>{course.icon}</Text>
                <View style={styles.progressContent}>
                  <View style={styles.progressTopRow}>
                    <Text style={styles.progressTitle}>{course.title}</Text>
                    <Text style={[styles.progressPct, { color: course.color }]}>{pct}%</Text>
                  </View>
                  <ProgressBar pct={pct} />
                </View>
              </View>
            );
          })}
        </View>

        {/* ── Reset (dev) ── */}
        <TouchableOpacity style={styles.resetBtn} onPress={reset} activeOpacity={0.7}>
          <Text style={styles.resetTxt}>Réinitialiser la progression</Text>
        </TouchableOpacity>

        <View style={{ height: S.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: S.lg, paddingTop: S.md },

  // ── Avatar ──
  avatarSection: { alignItems: 'center', marginBottom: S.lg },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: C.navy,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: S.sm,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarTxt:  { fontFamily: F.h, fontSize: 32, color: C.white },
  userName:   { fontFamily: F.h, fontSize: 22, color: C.navy, letterSpacing: -0.3, marginBottom: 8 },
  levelPill:  { backgroundColor: C.tealBg, borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 5 },
  levelPillTxt: { fontFamily: F.semi, fontSize: 13, color: C.teal },

  // ── XP Card ──
  xpCard: {
    backgroundColor: C.navy,
    borderRadius: R.xl,
    padding: S.md,
    marginBottom: S.md,
    gap: 8,
  },
  xpTopRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  xpCardLabel:  { fontFamily: F.mono, fontSize: 11, color: 'rgba(255,255,255,0.45)', letterSpacing: 1.5 },
  xpCardValue:  { fontFamily: F.mono, fontSize: 16, color: C.teal },
  xpSub:        { fontFamily: F.body, fontSize: 11, color: 'rgba(255,255,255,0.45)' },

  // ── Stats ──
  statsRow: {
    flexDirection: 'row',
    gap: S.sm,
    marginBottom: S.lg,
  },
  statBox: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.md,
    alignItems: 'center',
    gap: 3,
  },
  statValue: { fontFamily: F.h, fontSize: 20, color: C.navy },
  statLabel: { fontFamily: F.semi, fontSize: 11, color: C.grey },
  statSub:   { fontFamily: F.body, fontSize: 10, color: C.grey },

  // ── Section title ──
  sectionTitle: { fontFamily: F.semi, fontSize: 15, color: C.navy, marginBottom: S.sm },

  // ── Badges ──
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: S.sm,
    marginBottom: S.lg,
  },
  badgeCard: {
    width: '30%',
    backgroundColor: C.white,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.sm,
    alignItems: 'center',
    gap: 4,
  },
  badgeEmoji:      { fontSize: 28 },
  badgeLocked:     { opacity: 0.35 },
  badgeName:       { fontFamily: F.body, fontSize: 10, color: C.navy, textAlign: 'center', lineHeight: 13 },
  badgeLockedTxt:  { color: C.grey },
  badgeEarnedDot:  { width: 6, height: 6, borderRadius: 3 },

  // ── Progress list ──
  progressList: { gap: S.sm, marginBottom: S.lg },
  progressRow:  { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  progressIcon: { fontSize: 22, width: 32, textAlign: 'center' },
  progressContent: { flex: 1, gap: 5 },
  progressTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progressTitle:  { fontFamily: F.semi, fontSize: 13, color: C.navy },
  progressPct:    { fontFamily: F.mono, fontSize: 12 },

  // ── Reset ──
  resetBtn: {
    alignSelf: 'center',
    paddingHorizontal: S.md,
    paddingVertical: S.sm,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: S.md,
  },
  resetTxt: { fontFamily: F.body, fontSize: 12, color: C.grey },
});
