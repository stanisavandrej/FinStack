import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { C, F, R, S } from '../theme/tokens';

// ─── PILL BUTTON ─────────────────────────────────────────────
export function PillButton({ label, onPress, variant, style }) {
  const bg = variant === 'amber' ? C.amber : C.navy;
  const txtColor = variant === 'amber' ? C.navy : C.white;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.82}
      style={[styles.btn, { backgroundColor: bg }, style]}
    >
      <Text style={[styles.btnTxt, { color: txtColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────────
export function ProgressBar({ pct, style }) {
  const p = Math.min(100, Math.max(0, pct || 0));
  return (
    <View style={[styles.track, style]}>
      <View style={[styles.fill, { flex: p }]} />
      {p < 100 && <View style={{ flex: 100 - p }} />}
    </View>
  );
}

// ─── CARD ─────────────────────────────────────────────────────
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── ICON BOX ─────────────────────────────────────────────────
export function IconBox({ children, color }) {
  return (
    <View style={[styles.iconBox, color && { backgroundColor: color }]}>
      {children}
    </View>
  );
}

// ─── SVG ICONS (24px, 1.5px stroke, navy) ────────────────────
const IC = C.navy;
const ST = { stroke: IC, strokeWidth: 1.5, fill: 'none' };

export function IcoDoc({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
      <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </Svg>
  );
}

export function IcoWallet({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z" stroke={color} strokeWidth="1.5"/>
      <Path d="M16 3H8L4 7h16l-4-4z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
      <Circle cx="17" cy="13" r="1.5" fill={color}/>
    </Svg>
  );
}

export function IcoBulb({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 18h6M10 21h4M12 2a7 7 0 017 7c0 2.76-1.56 5.17-3.88 6.44L15 17H9l-.12-1.56A7 7 0 0112 2z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

export function IcoBell({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <Path d="M13.73 21a2 2 0 01-3.46 0" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </Svg>
  );
}

export function IcoHome({ color = C.teal, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
    </Svg>
  );
}

export function IcoBook({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 19.5A2.5 2.5 0 016.5 17H20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" stroke={color} strokeWidth="1.5"/>
    </Svg>
  );
}

export function IcoTarget({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="6"  stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2"  fill={color}/>
    </Svg>
  );
}

export function IcoUser({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth="1.5"/>
    </Svg>
  );
}

export function IcoShield({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 2L4 6v6c0 5.25 3.5 9.74 8 11 4.5-1.26 8-5.75 8-11V6L12 2z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/>
      <Path d="M9 12l2 2 4-4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

export function IcoChart({ color = IC, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V10M12 20V4M6 20v-6" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </Svg>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: R.pill,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  btnTxt: {
    fontFamily: F.semi,
    fontSize: 15,
  },
  track: {
    height: 5,
    backgroundColor: C.track,
    borderRadius: R.pill,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  fill: {
    backgroundColor: C.teal,
    borderRadius: R.pill,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: R.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    padding: S.md,
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.tealBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: S.sm,
  },
});