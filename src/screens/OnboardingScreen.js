import {
  Dimensions, Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IcoChart, IcoDoc, IconBox, IcoWallet, PillButton } from '../components/shared';
import { C, F, R, S } from '../theme/tokens';

const W = Dimensions.get('window').width;

// Individual floating card
function FloatCard({ title, body, Icon, style }) {
  return (
    <View style={[styles.floatCard, style]}>
      <IconBox>
        <Icon size={20} color={C.teal} />
      </IconBox>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardBody} numberOfLines={2}>{body}</Text>
    </View>
  );
}

export default function OnboardingScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.root} edges={['top']}>

      {/* ── Floating cards area ── */}
      <View style={styles.stage}>
        {/* Back-left card */}
        <FloatCard
          title="Investir intelligemment"
          body="PEA, ETF, Assurance-vie — les outils des experts."
          Icon={IcoChart}
          style={styles.cardBL}
        />
        {/* Back-right card */}
        <FloatCard
          title="Comprendre le crédit"
          body="TAEG, crédit conso, évitez les pièges bancaires."
          Icon={IcoWallet}
          style={styles.cardBR}
        />
        {/* Front card */}
        <FloatCard
          title="Budget & Épargne"
          body="Livret A, règle 50/30/20, épargne de précaution."
          Icon={IcoDoc}
          style={styles.cardF}
        />
      </View>

      {/* ── Bottom sheet ── */}
      <View style={styles.sheet}>
        <View style={styles.dragPill} />

        <Text style={styles.headline}>
          Bienvenue sur FinStack :{'\n'}Votre guide vers{'\n'}la liberté financière
        </Text>

        <Text style={styles.tagline}>
          Apprenez la finance comme avec un ami de confiance.
        </Text>

        <PillButton
          label="Commencer gratuitement"
          onPress={() => navigation.navigate('Main')}
          style={{ marginTop: S.lg }}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Main')}
          style={styles.secondaryRow}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryTxt}>
            Déjà un compte ?{' '}
            <Text style={{ fontFamily: F.semi, color: C.navy }}>
              Se connecter
            </Text>
          </Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const CARD_W = W * 0.58;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },

  // ── Stage ──
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  floatCard: {
    position: 'absolute',
    width: CARD_W,
    backgroundColor: C.white,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.md,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  cardTitle: {
    fontFamily: F.semi,
    fontSize: 14,
    color: C.navy,
    marginBottom: 4,
  },
  cardBody: {
    fontFamily: F.body,
    fontSize: 12,
    color: C.grey,
    lineHeight: 17,
  },

  // Card positions — mimic the reference stacking
  cardF: {
    transform: [{ rotate: '-2deg' }],
    zIndex: 3,
  },
  cardBR: {
    transform: [{ rotate: '5deg' }, { translateX: 22 }, { translateY: -18 }],
    zIndex: 2,
    opacity: 0.75,
  },
  cardBL: {
    transform: [{ rotate: '-7deg' }, { translateX: -16 }, { translateY: 28 }],
    zIndex: 1,
    opacity: 0.6,
  },

  // ── Bottom sheet ──
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: S.lg,
    paddingTop: S.sm,
    paddingBottom: Platform.OS === 'ios' ? 36 : S.lg,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 16,
  },
  dragPill: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.border,
    marginBottom: S.lg,
  },
  headline: {
    fontFamily: F.h,
    fontSize: 26,
    color: C.navy,
    lineHeight: 31,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: F.body,
    fontSize: 15,
    color: C.grey,
    fontStyle: 'italic',
    marginTop: S.sm,
    lineHeight: 22,
  },
  secondaryRow: {
    alignItems: 'center',
    marginTop: S.md,
    paddingBottom: S.xs,
  },
  secondaryTxt: {
    fontFamily: F.body,
    fontSize: 13,
    color: C.grey,
  },
});