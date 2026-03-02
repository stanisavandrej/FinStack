import { Image } from 'expo-image';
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

const MILESTONE_IMG = require('../../assets/images/general/milestone.png');

const W = Dimensions.get('window').width;
const MODAL_W = W - S.lg * 2;

export default function RewardModal({ visible, onClose, onClaim, courseName }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Dark overlay */}
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      {/* Modal card */}
      <View style={styles.centeredView} pointerEvents="box-none">
        <View style={styles.modal}>

          {/* Full-width illustration — flush to top, rounded top corners */}
          <Image
            source={MILESTONE_IMG}
            style={styles.illustration}
            contentFit="cover"
          />

          {/* Close button — overlaid on top of the image */}
          <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.closeX}>✕</Text>
          </TouchableOpacity>

          {/* Content below image */}
          <View style={styles.content}>
            <Text style={styles.title}>Félicitations !</Text>
            <Text style={styles.body}>
              {courseName
                ? `Vous avez terminé le cours "${courseName}" !`
                : 'Vous avez accompli un nouvel objectif financier !'}
              {'\n'}Continuez sur cette lancée.
            </Text>

            <PillButton
              label="Récupérer la récompense"
              onPress={onClaim}
              style={styles.cta}
            />
          </View>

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
    width: MODAL_W,
    overflow: 'hidden',          // clips the image to the rounded corners
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.28,
    shadowRadius: 48,
    elevation: 24,
  },

  // Image — full width, top half of the card
  illustration: {
    width: MODAL_W,
    height: MODAL_W * 0.65,      // ~65% aspect ratio
  },

  // Close button overlaid on image
  closeBtn: {
    position: 'absolute',
    top: S.md,
    right: S.md,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeX: { fontFamily: F.body, fontSize: 12, color: C.grey },

  // Text + CTA section
  content: {
    padding: S.lg,
    alignItems: 'center',
  },
  title: {
    fontFamily: F.h,
    fontSize: 24,
    color: C.navy,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: S.sm,
  },
  body: {
    fontFamily: F.body,
    fontSize: 14,
    color: C.grey,
    textAlign: 'center',
    lineHeight: 21,
  },
  cta: {
    marginTop: S.lg,
    alignSelf: 'stretch',
  },
});
