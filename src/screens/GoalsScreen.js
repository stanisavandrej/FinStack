import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C, F, S } from '../theme/tokens';

const PLACEHOLDER_GOALS = [
  { emoji: '🏠', label: 'Apport immobilier', target: '20 000 €', hint: 'Bientôt disponible' },
  { emoji: '🌴', label: 'Fonds vacances',    target: '2 000 €',  hint: 'Bientôt disponible' },
  { emoji: '💼', label: 'Fonds d\'urgence',  target: '6 000 €',  hint: 'Bientôt disponible' },
];

export default function GoalsScreen() {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.content}>
        <Text style={styles.heading}>Objectifs</Text>
        <Text style={styles.sub}>Définissez des objectifs d\'épargne et suivez votre progression.</Text>

        <View style={styles.comingSoon}>
          <Text style={styles.comingSoonEmoji}>🚀</Text>
          <Text style={styles.comingSoonTitle}>Fonctionnalité à venir</Text>
          <Text style={styles.comingSoonBody}>
            La gestion des objectifs financiers sera disponible dans la prochaine version.
            En attendant, continuez vos leçons pour accumuler des XP !
          </Text>
        </View>

        {PLACEHOLDER_GOALS.map((goal, i) => (
          <View key={i} style={styles.goalCard}>
            <Text style={styles.goalEmoji}>{goal.emoji}</Text>
            <View style={styles.goalText}>
              <Text style={styles.goalLabel}>{goal.label}</Text>
              <Text style={styles.goalTarget}>{goal.target}</Text>
            </View>
            <View style={styles.goalHintBadge}>
              <Text style={styles.goalHint}>{goal.hint}</Text>
            </View>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: S.lg, paddingTop: S.md },

  heading: { fontFamily: F.h, fontSize: 30, color: C.navy, letterSpacing: -0.5, marginBottom: 4 },
  sub:     { fontFamily: F.body, fontSize: 14, color: C.grey, marginBottom: S.lg },

  comingSoon: {
    backgroundColor: C.tealBg,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: C.teal,
    padding: S.lg,
    alignItems: 'center',
    gap: 8,
    marginBottom: S.lg,
  },
  comingSoonEmoji: { fontSize: 36 },
  comingSoonTitle: { fontFamily: F.semi, fontSize: 16, color: C.teal },
  comingSoonBody:  { fontFamily: F.body, fontSize: 13, color: C.grey, textAlign: 'center', lineHeight: 19 },

  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.md,
    marginBottom: S.sm,
    opacity: 0.6,
    gap: S.sm,
  },
  goalEmoji:  { fontSize: 24 },
  goalText:   { flex: 1 },
  goalLabel:  { fontFamily: F.semi, fontSize: 14, color: C.navy },
  goalTarget: { fontFamily: F.mono, fontSize: 12, color: C.grey },
  goalHintBadge: {
    backgroundColor: C.bg,
    borderRadius: 100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: C.border,
  },
  goalHint: { fontFamily: F.body, fontSize: 10, color: C.grey },
});
