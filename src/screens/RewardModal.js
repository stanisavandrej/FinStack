import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity, TouchableWithoutFeedback,
  View,
} from 'react-native';
import { PillButton } from '../components/shared';
import { C, F, R, S } from '../theme/tokens';

const W = Dimensions.get('window').width;

export default function RewardModal({ visible, onClose, onClaim, courseName }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Dark blurred overlay */}
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      {/* Modal card */}
      <View style={styles.centeredView} pointerEvents="box-none">
        <View style={styles.modal}>

          {/* Close button */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.closeX}>✕</Text>
          </TouchableOpacity>

          {/* Illustration placeholder */}
          <View style={styles.illustration}>
            <Text style={styles.illustrationTxt}>💰</Text>
          </View>

          {/* Copy */}
          <Text style={styles.title}>
            Jalon atteint !{'\n'}🏅 Félicitations !
          </Text>
          <Text style={styles.body}>
            {courseName
              ? `Vous avez terminé le cours "${courseName}" !`
              : 'Vous avez accompli un nouvel objectif financier !'}
            {'\n'}Continuez sur cette lancée.
          </Text>

          {/* CTA */}
          <PillButton
            label="Réclamez votre récompense"
            onPress={onClaim}
            style={styles.cta}
          />

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18,33,58,0.55)',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: S.lg,
  },
  modal: {
    backgroundColor: C.white,
    borderRadius: R.xl,
    padding: S.lg,
    width: W - S.lg * 2,
    alignItems: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.28,
    shadowRadius: 48,
    elevation: 24,
  },

  // Close
  closeBtn: {
    position: 'absolute',
    top: S.md,
    right: S.md,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeX: { fontFamily: F.body, fontSize: 12, color: C.grey },

  // Illustration placeholder
  illustration: {
    width: 120,
    height: 100,
    borderRadius: R.lg,
    backgroundColor: C.bg,
    borderWidth: 1.5,
    borderColor: C.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: S.lg,
    marginTop: S.sm,
  },
  illustrationTxt: { fontSize: 40 },

  // Text
  title: {
    fontFamily: F.h,
    fontSize: 24,
    color: C.navy,
    textAlign: 'center',
    lineHeight: 28,
    letterSpacing: -0.4,
    marginBottom: S.sm,
  },
  body: {
    fontFamily: F.body,
    fontSize: 14,
    color: C.grey,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: S.xs,
  },
  cta: {
    marginTop: S.lg,
    alignSelf: 'stretch',
  },
});