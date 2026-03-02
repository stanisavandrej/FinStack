import { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, F, R, S } from '../theme/tokens';

const { width: W } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '👆',
    color: '#00B4A6',
    colorBg: '#E6F7F6',
    title: 'Glissez pour apprendre',
    body: 'Chaque leçon est divisée en cartes. Glissez vers la gauche pour avancer, vers la droite pour revenir en arrière.',
    hint: 'Vous pouvez aussi utiliser les boutons en bas',
  },
  {
    emoji: '🧠',
    color: '#6C5CE7',
    colorBg: '#EDE8FD',
    title: 'Testez vos connaissances',
    body: 'Après chaque leçon, un quiz vous attend. Répondez correctement pour gagner des XP et voir les explications détaillées.',
    hint: 'Chaque bonne réponse vous rapporte +20 XP',
  },
  {
    emoji: '🏆',
    color: '#F7A325',
    colorBg: '#FEF3DC',
    title: 'Progressez et montez en niveau',
    body: 'Chaque leçon lue vaut 50 XP. Terminez un cours complet pour débloquer un badge exclusif et 200 XP bonus.',
    hint: 'Revenez chaque jour pour maintenir votre série 🔥',
  },
];

// ─── Single slide ─────────────────────────────────────────────
function Slide({ slide, style }) {
  return (
    <Animated.View style={[styles.slide, style]}>
      <View style={[styles.emojiWrap, { backgroundColor: slide.colorBg }]}>
        <Text style={styles.emoji}>{slide.emoji}</Text>
      </View>
      <Text style={styles.slideTitle}>{slide.title}</Text>
      <Text style={styles.slideBody}>{slide.body}</Text>
      <View style={[styles.hintBox, { borderColor: slide.color + '40', backgroundColor: slide.colorBg }]}>
        <Text style={[styles.hintTxt, { color: slide.color }]}>{slide.hint}</Text>
      </View>
    </Animated.View>
  );
}

export default function AppTutorial({ visible, onDone }) {
  const [current, setCurrent]   = useState(0);
  const currentRef              = useRef(0);
  const translateX              = useRef(new Animated.Value(0)).current;

  function updateSlide(idx) {
    currentRef.current = idx;
    setCurrent(idx);
  }

  function advance() {
    if (currentRef.current >= SLIDES.length - 1) {
      onDone();
      return;
    }
    Animated.timing(translateX, { toValue: -W, duration: 220, useNativeDriver: true })
      .start(() => {
        translateX.setValue(0);
        updateSlide(currentRef.current + 1);
      });
  }

  function goBack() {
    if (currentRef.current === 0) return;
    Animated.timing(translateX, { toValue: W, duration: 220, useNativeDriver: true })
      .start(() => {
        translateX.setValue(0);
        updateSlide(currentRef.current - 1);
      });
  }

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => translateX.setValue(g.dx),
      onPanResponderRelease: (_, g) => {
        if (g.dx < -W * 0.25) {
          advance();
        } else if (g.dx > W * 0.25 && currentRef.current > 0) {
          goBack();
        } else {
          Animated.spring(translateX, { toValue: 0, friction: 6, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  const slide    = SLIDES[current];
  const isLast   = current === SLIDES.length - 1;

  return (
    <Modal visible={visible} animationType="fade" transparent={false} statusBarTranslucent>
      <SafeAreaView style={[styles.root, { backgroundColor: slide.colorBg }]} edges={['top', 'bottom']}>

        {/* Skip */}
        <TouchableOpacity style={styles.skipBtn} onPress={onDone} activeOpacity={0.7}>
          <Text style={styles.skipTxt}>Passer</Text>
        </TouchableOpacity>

        {/* Logo */}
        <View style={styles.logoRow}>
          <Text style={styles.logo}>FinStack</Text>
        </View>

        {/* Slide */}
        <View style={styles.slideArea} {...panResponder.panHandlers}>
          <Animated.View style={{ transform: [{ translateX }], flex: 1 }}>
            <Slide slide={slide} />
          </Animated.View>
        </View>

        {/* Dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => {
              if (i > currentRef.current) advance();
              else if (i < currentRef.current) goBack();
            }}>
              <View style={[
                styles.dot,
                i === current && { width: 24, backgroundColor: slide.color },
                i !== current && { backgroundColor: slide.color + '30' },
              ]} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {current > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={goBack} activeOpacity={0.8}>
              <Text style={styles.backBtnTxt}>←</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: slide.color }, current === 0 && { flex: 1 }]}
            onPress={advance}
            activeOpacity={0.85}
          >
            <Text style={styles.nextBtnTxt}>
              {isLast ? 'Commencer l\'aventure 🚀' : 'Suivant'}
            </Text>
          </TouchableOpacity>
        </View>

      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  skipBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: S.lg,
    paddingTop: S.sm,
    paddingBottom: S.sm,
  },
  skipTxt: { fontFamily: F.semi, fontSize: 14, color: C.grey },

  logoRow: { alignItems: 'center', marginBottom: S.sm },
  logo:    { fontFamily: F.h, fontSize: 20, color: C.navy, letterSpacing: -0.5 },

  // ── Slide ──
  slideArea: { flex: 1, paddingHorizontal: S.lg },
  slide:     { flex: 1, justifyContent: 'center', alignItems: 'center', gap: S.lg },

  emojiWrap: {
    width: 100, height: 100,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  emoji: { fontSize: 48 },

  slideTitle: {
    fontFamily: F.h,
    fontSize: 26,
    color: C.navy,
    textAlign: 'center',
    letterSpacing: -0.4,
    lineHeight: 31,
  },
  slideBody: {
    fontFamily: F.body,
    fontSize: 16,
    color: C.navy,
    textAlign: 'center',
    lineHeight: 25,
    opacity: 0.75,
    paddingHorizontal: S.sm,
  },
  hintBox: {
    borderRadius: R.lg,
    borderWidth: 1.5,
    paddingHorizontal: S.md,
    paddingVertical: S.sm,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  hintTxt: { fontFamily: F.semi, fontSize: 13, textAlign: 'center' },

  // ── Dots ──
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: S.md },
  dot:     { height: 8, width: 8, borderRadius: 4 },

  // ── Buttons ──
  actions: {
    flexDirection: 'row',
    gap: S.sm,
    paddingHorizontal: S.lg,
    paddingBottom: S.lg,
  },
  backBtn: {
    width: 52, height: 54,
    borderRadius: R.pill,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnTxt: { fontFamily: F.semi, fontSize: 18, color: C.navy },
  nextBtn: {
    flex: 1, height: 54,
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
