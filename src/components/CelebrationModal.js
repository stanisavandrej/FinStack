import { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { C, F, R, S } from '../theme/tokens';

const { width: W } = Dimensions.get('window');

const MESSAGES = [
  { min: 1.0, emoji: '🏆', label: 'Score parfait !',        sub: 'Vous maîtrisez le sujet !' },
  { min: 0.6, emoji: '👏', label: 'Très bien joué !',       sub: 'Bonne maîtrise du sujet.' },
  { min: 0.0, emoji: '📚', label: 'Continuez à pratiquer !', sub: 'Chaque erreur est une leçon.' },
];

export default function CelebrationModal({ visible, score, total, xpEarned, lessonTitle, courseColor, onContinue }) {
  const scale   = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scale.setValue(0.6);
      opacity.setValue(0);
    }
  }, [visible]);

  const pct = total > 0 ? score / total : 0;
  const msg = MESSAGES.find((m) => pct >= m.min) ?? MESSAGES[MESSAGES.length - 1];
  const xpColor = courseColor ?? C.teal;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      {/* Dimmed overlay */}
      <TouchableWithoutFeedback onPress={onContinue}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      {/* Card */}
      <View style={styles.centeredView} pointerEvents="box-none">
        <Animated.View style={[styles.card, { transform: [{ scale }], opacity }]}>

          {/* Colored top band */}
          <View style={[styles.topBand, { backgroundColor: xpColor }]} />

          {/* Big emoji */}
          <View style={[styles.emojiRing, { borderColor: xpColor }]}>
            <Text style={styles.emojiTxt}>{msg.emoji}</Text>
          </View>

          {/* Labels */}
          <Text style={[styles.title, { color: xpColor }]}>{msg.label}</Text>
          <Text style={styles.lessonName}>{lessonTitle}</Text>
          <Text style={styles.subTxt}>{msg.sub}</Text>

          {/* Score + XP row */}
          <View style={styles.statsRow}>
            <View style={[styles.statBox, { borderColor: xpColor + '30', backgroundColor: xpColor + '10' }]}>
              <Text style={[styles.statVal, { color: xpColor }]}>{score}/{total}</Text>
              <Text style={styles.statLbl}>bonnes réponses</Text>
            </View>
            <View style={[styles.statBox, { borderColor: xpColor + '30', backgroundColor: xpColor + '10' }]}>
              <Text style={[styles.statVal, { color: xpColor }]}>+{xpEarned} XP</Text>
              <Text style={styles.statLbl}>gagnés</Text>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: xpColor }]}
            onPress={onContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.btnTxt}>Voir mes résultats</Text>
          </TouchableOpacity>

          <Text style={styles.tapHint}>ou appuyez n'importe où</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18,33,58,0.6)',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: S.lg,
  },
  card: {
    width: W - S.lg * 2,
    backgroundColor: C.white,
    borderRadius: R.xl,
    paddingBottom: S.lg,
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.25,
    shadowRadius: 48,
    elevation: 24,
    gap: S.sm,
  },

  topBand: { width: '100%', height: 6 },

  emojiRing: {
    width: 90, height: 90,
    borderRadius: 45,
    borderWidth: 4,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: S.md,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  emojiTxt: { fontSize: 42 },

  title:      { fontFamily: F.h, fontSize: 22, letterSpacing: -0.3, textAlign: 'center' },
  lessonName: { fontFamily: F.semi, fontSize: 14, color: C.navy, textAlign: 'center', paddingHorizontal: S.lg },
  subTxt:     { fontFamily: F.body, fontSize: 13, color: C.grey, textAlign: 'center', paddingHorizontal: S.lg },

  statsRow: {
    flexDirection: 'row',
    gap: S.sm,
    paddingHorizontal: S.lg,
    width: '100%',
    marginTop: S.xs,
  },
  statBox: {
    flex: 1,
    borderRadius: R.lg,
    borderWidth: 1.5,
    paddingVertical: S.sm,
    alignItems: 'center',
    gap: 3,
  },
  statVal: { fontFamily: F.h, fontSize: 20 },
  statLbl: { fontFamily: F.body, fontSize: 11, color: C.grey },

  btn: {
    marginTop: S.sm,
    marginHorizontal: S.lg,
    alignSelf: 'stretch',
    height: 52,
    borderRadius: R.pill,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  btnTxt:  { fontFamily: F.semi, fontSize: 15, color: C.white },
  tapHint: { fontFamily: F.body, fontSize: 11, color: C.grey, marginTop: S.xs },
});
