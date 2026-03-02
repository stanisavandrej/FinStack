import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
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

const { width: W } = Dimensions.get('window');
const SWIPE_THRESHOLD = W * 0.28;
const FLY_DISTANCE   = W * 1.2;

function BackIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M19 12H5M12 5l-7 7 7 7" stroke={C.navy} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

export default function LessonScreen({ navigation, route }) {
  const { courseId, lessonId } = route.params;
  const course  = getCourse(courseId);
  const lesson  = getLesson(courseId, lessonId);
  const cards   = lesson?.cards ?? [];

  // ── State ──
  const [index, setIndex]    = useState(0);
  const indexRef             = useRef(0);   // always-fresh mirror for PanResponder closures
  const completeLesson       = useUserStore((s) => s.completeLesson);
  const completedLessons     = useUserStore((s) => s.completedLessons);
  const alreadyDone          = completedLessons.includes(lessonId);

  function updateIndex(n) {
    indexRef.current = n;
    setIndex(n);
  }

  // ── Tinder animation values ──
  const position = useRef(new Animated.ValueXY()).current;

  const rotation = position.x.interpolate({
    inputRange: [-W / 2, 0, W / 2],
    outputRange: ['-13deg', '0deg', '13deg'],
    extrapolate: 'clamp',
  });

  const cardTransform = {
    transform: [
      { translateX: position.x },
      { translateY: position.y },
      { rotate: rotation },
    ],
  };

  const ghostScale = position.x.interpolate({
    inputRange: [-W / 2, 0, W / 2],
    outputRange: [1, 0.92, 1],
    extrapolate: 'clamp',
  });

  const leftHintOpacity = position.x.interpolate({
    inputRange: [-W / 3, -30, 0],
    outputRange: [1, 0.4, 0],
    extrapolate: 'clamp',
  });
  const rightHintOpacity = position.x.interpolate({
    inputRange: [0, 30, W / 3],
    outputRange: [0, 0.4, 1],
    extrapolate: 'clamp',
  });

  // ── Swipe helpers ──
  function snapBack() {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 6,
      tension: 80,
      useNativeDriver: false,
    }).start();
  }

  function flyAndAdvance(dir) {
    const toX = dir === 'left' ? -FLY_DISTANCE : FLY_DISTANCE;
    // Timing instead of spring: fixed 260ms, no unpredictable spring tail
    Animated.timing(position, {
      toValue: { x: toX, y: 20 },
      duration: 260,
      useNativeDriver: false,
    }).start(() => {
      const cur = indexRef.current;
      if (dir === 'left') {
        if (cur >= cards.length - 1) {
          position.setValue({ x: 0, y: 0 });
          handleLessonComplete();
        } else {
          // Update index first so React re-renders with new content before
          // position resets to center — prevents 1-frame flash of old card.
          updateIndex(cur + 1);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          requestAnimationFrame(() => position.setValue({ x: 0, y: 0 }));
        }
      } else {
        if (cur > 0) {
          updateIndex(cur - 1);
          requestAnimationFrame(() => position.setValue({ x: 0, y: 0 }));
        }
      }
    });
  }

  // ── PanResponder (created once — uses refs to stay correct) ──
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder:  () => false,
      onMoveShouldSetPanResponder:   (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove:            Animated.event(
        [null, { dx: position.x, dy: position.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (_, g) => {
        const fastLeft  = g.vx < -0.8;
        const fastRight = g.vx >  0.8;
        if (g.dx < -SWIPE_THRESHOLD || fastLeft) {
          flyAndAdvance('left');
        } else if ((g.dx > SWIPE_THRESHOLD || fastRight) && indexRef.current > 0) {
          flyAndAdvance('right');
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: () => snapBack(),
    })
  ).current;

  function handleLessonComplete() {
    if (!alreadyDone) {
      completeLesson(lessonId, courseId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    navigation.replace('Quiz', { courseId, lessonId });
  }

  // ── Guards ──
  if (!course || !lesson) return null;
  const card      = cards[index] ?? cards[cards.length - 1];
  const nextCard  = cards[index + 1] ?? null;
  const isLast    = index >= cards.length - 1;
  const isFirst   = index === 0;
  if (!card) return null;

  // Computed once per render — no IIFE in JSX
  const isFunFact   = card.type === 'funFact';
  const accentColor = isFunFact ? C.amber : course.color;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>

      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <BackIcon />
        </TouchableOpacity>
        <View style={styles.dotsRow}>
          {cards.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i <= index ? course.color : C.track },
                i === index && styles.dotActive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.cardCounter}>{index + 1}/{cards.length}</Text>
      </View>

      {/* ── Lesson title ── */}
      <View style={styles.titleRow}>
        <Text style={styles.lessonTitle} numberOfLines={1}>{lesson.title}</Text>
        <View style={[styles.coursePill, { backgroundColor: course.colorBg }]}>
          <Text style={[styles.coursePillTxt, { color: course.color }]}>
            {course.icon} {course.title}
          </Text>
        </View>
      </View>

      {/* ── Card stack ── */}
      <View style={styles.cardArea}>

        {/* Off-screen pre-render of next card — warms up text layout before swipe */}
        {nextCard && (
          <View style={styles.preRender} pointerEvents="none">
            <Text style={nextCard.type === 'funFact' ? styles.funFactLabel : styles.cardTitle}>
              {nextCard.type === 'funFact' ? 'Le savais-tu ?' : nextCard.title}
            </Text>
            <Text style={[styles.cardBody, nextCard.type === 'funFact' && styles.cardBodyFunFact]}>
              {nextCard.body}
            </Text>
          </View>
        )}

        {/* Ghost / next card behind */}
        {!isLast && (
          <Animated.View
            style={[styles.card, styles.ghostCard, { transform: [{ scale: ghostScale }] }]}
            pointerEvents="none"
          />
        )}

        {/* Active card — swipeable */}
        <Animated.View
          style={[styles.card, isFunFact && styles.cardFunFact, cardTransform]}
          {...panResponder.panHandlers}
        >
          {/* Direction hints */}
          <Animated.View style={[styles.hint, styles.hintLeft, { opacity: leftHintOpacity }]}>
            <Text style={[styles.hintTxt, { color: accentColor }]}>← Précédent</Text>
          </Animated.View>
          <Animated.View style={[styles.hint, styles.hintRight, { opacity: rightHintOpacity }]}>
            <Text style={[styles.hintTxt, { color: accentColor }]}>Suivant →</Text>
          </Animated.View>

          {/* Accent bar */}
          {(card.highlight || isFunFact) && (
            <View style={[styles.highlightBar, { backgroundColor: accentColor }]} />
          )}

          {/* Emoji */}
          <View style={[styles.cardEmoji, { backgroundColor: isFunFact ? '#FEFADC' : course.colorBg }]}>
            <Text style={styles.emoji}>{card.emoji}</Text>
          </View>

          {/* Title */}
          {isFunFact
            ? <Text style={styles.funFactLabel}>Le savais-tu ?</Text>
            : <Text style={styles.cardTitle}>{card.title}</Text>
          }
          <Text style={[styles.cardBody, isFunFact && styles.cardBodyFunFact]}>{card.body}</Text>
        </Animated.View>
      </View>

      {/* ── Nav buttons ── */}
      <View style={styles.navRow}>
        <TouchableOpacity
          style={[styles.navBtn, styles.navBtnBack, isFirst && styles.navBtnDisabled]}
          onPress={isFirst ? undefined : () => flyAndAdvance('right')}
          activeOpacity={isFirst ? 1 : 0.8}
        >
          <Text style={[styles.navBtnBackTxt, isFirst && { opacity: 0.3 }]}>←</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navBtn, styles.navBtnMain, { backgroundColor: accentColor }]}
          onPress={() => flyAndAdvance('left')}
          activeOpacity={0.85}
        >
          <Text style={styles.navBtnMainTxt}>
            {isLast ? 'Commencer le quiz' : 'Suivant'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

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
  dotsRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot:     { height: 8, width: 8, borderRadius: 4 },
  dotActive: { width: 20 },
  cardCounter: { fontFamily: F.mono, fontSize: 12, color: C.grey, minWidth: 32, textAlign: 'right' },

  // ── Title row ──
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: S.lg,
    paddingBottom: S.sm,
    gap: S.sm,
    flexWrap: 'wrap',
  },
  lessonTitle:    { fontFamily: F.h, fontSize: 19, color: C.navy, letterSpacing: -0.3, flex: 1 },
  coursePill:     { paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.pill },
  coursePillTxt:  { fontFamily: F.semi, fontSize: 10 },

  // ── Card area ──
  cardArea: {
    flex: 1,
    paddingHorizontal: S.lg,
    paddingBottom: S.sm,
  },

  // Off-screen pre-render: forces text layout before swipe completes
  preRender: {
    position: 'absolute',
    opacity: 0,
    top: 0, left: S.lg, right: S.lg, bottom: S.sm,
    padding: S.lg,
    overflow: 'hidden',
    zIndex: -1,
  },

  card: {
    position: 'absolute',
    top: 0, left: S.lg, right: S.lg, bottom: S.sm,
    backgroundColor: C.white,
    borderRadius: R.xl,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.lg,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
    overflow: 'hidden',
  },
  ghostCard: {
    top: 8,
    left: S.lg + 8,
    right: S.lg + 8,
    bottom: S.sm + 8,
    opacity: 0.45,
    zIndex: 0,
  },

  // ── Direction hints (inside card) ──
  hint: {
    position: 'absolute',
    top: S.md,
    zIndex: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: R.pill,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1.5,
  },
  hintLeft:  { left: S.md, borderColor: C.border },
  hintRight: { right: S.md, borderColor: C.border },
  hintTxt:   { fontFamily: F.semi, fontSize: 12 },

  // ── Card content ──
  highlightBar: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 4,
    borderTopLeftRadius: R.xl,
    borderTopRightRadius: R.xl,
  },
  cardEmoji: {
    width: 64, height: 64,
    borderRadius: R.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: S.md,
    marginTop: S.sm,
  },
  emoji:     { fontSize: 30 },
  cardTitle: { fontFamily: F.semi, fontSize: 20, color: C.navy, marginBottom: S.md, lineHeight: 26 },
  cardBody:  { fontFamily: F.body, fontSize: 15, color: C.navy, lineHeight: 24, opacity: 0.85 },

  // ── Fun fact card variants ──
  cardFunFact:     { backgroundColor: '#FFFDF4', borderColor: '#FAD02E' },
  funFactLabel:    { fontFamily: F.h, fontSize: 22, color: '#9A6800', marginBottom: S.md, lineHeight: 28 },
  cardBodyFunFact: { fontSize: 16, lineHeight: 26, opacity: 1 },

  // ── Nav row ──
  navRow: {
    flexDirection: 'row',
    gap: S.sm,
    paddingHorizontal: S.lg,
    paddingBottom: S.lg,
    paddingTop: S.sm,
  },
  navBtn: {
    height: 52,
    borderRadius: R.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnBack: {
    width: 52,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  navBtnBackTxt:   { fontFamily: F.semi, fontSize: 18, color: C.navy },
  navBtnMain: {
    flex: 1,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  navBtnMainTxt:   { fontFamily: F.semi, fontSize: 15, color: C.white },
  navBtnDisabled:  { opacity: 0.35 },
});
