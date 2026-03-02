import { Image } from 'expo-image';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PillButton } from '../components/shared';
import { C, F, S } from '../theme/tokens';

const WELCOME_IMG = require('../../assets/images/general/welcome before signin.png');

export default function OnboardingScreen({ navigation }) {
  return (
    <View style={styles.root}>

      {/* Full-screen illustration */}
      <Image
        source={WELCOME_IMG}
        style={styles.hero}
        contentFit="cover"
      />

      {/* Buttons overlaid at the bottom */}
      <SafeAreaView style={styles.overlay} edges={['bottom']}>
        <PillButton
          label="Commencer gratuitement"
          onPress={() => navigation.navigate('Main')}
        />

        <TouchableOpacity
          onPress={() => navigation.navigate('Main')}
          style={styles.secondaryRow}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryTxt}>
            Déjà un compte ?{' '}
            <Text style={{ fontFamily: F.semi, color: C.white }}>
              Se connecter
            </Text>
          </Text>
        </TouchableOpacity>
      </SafeAreaView>

    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  hero: {
    ...StyleSheet.absoluteFillObject,
  },

  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: S.lg,
    paddingBottom: Platform.OS === 'ios' ? 8 : S.lg,
  },

  secondaryRow: {
    alignItems: 'center',
    marginTop: S.md,
    paddingBottom: S.xs,
  },
  secondaryTxt: {
    fontFamily: F.body,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
});
