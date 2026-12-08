import { useWindowDimensions } from 'react-native';
/**
 * ReadyKit design tokens.
 * Identity: "field kit" — deep marine #0B3954 primary, sky #3FA7D6 accent,
 * warm sand #F7F3EA ground, ink #14232E. Display face Rubik (700/800) via
 * @expo-google-fonts/rubik — a NEW family, different from the previous
 * app (Manrope, ink navy + tangerine, flat navy bottom tab bar, shopping
 * lanes, basket refresh). ReadyKit instead uses a LEFT ICON RAIL (narrow marine rail,
 * content to the right), a typographic readiness hero with a big percent
 * number and a SEGMENTED readiness bar (not a ring), sand category cards
 * with a left colour spine, an expiry timeline, and full-screen takeovers
 * for item detail. Refresh motif: a lantern filling with light.
 */
export const palette = {
  ground: '#F7F3EA', groundDeep: '#EFE7D6',
  marine: '#0B3954', marineDeep: '#072A3F', marineSoft: '#DCE9F0',
  sky: '#3FA7D6', skyDeep: '#2B7CA6', skySoft: '#DDF0F9',
  sand: '#FFFFFF', sandCard: '#FFFDF7',
  ink: '#14232E', inkSoft: '#43545F', inkLight: '#8494A0',
  ok: '#1F7A4D', okSoft: '#DFF3E6', warn: '#B45309', warnSoft: '#FDEECB',
  error: '#B42318', errorSoft: '#FDECEA', success: '#1F7A4D', successSoft: '#DFF3E6',
  body: '#43545F', muted: '#C9D4DA', line: 'rgba(11, 57, 84, 0.13)',
  surface: '#FFFFFF', glass: 'rgba(255, 255, 255, 0.74)', glassStrong: 'rgba(255, 255, 255, 0.93)',
  sheet: 'rgba(255, 253, 247, 0.97)', aurora: ['#F7F3EA', '#EFE7D6', '#DDF0F9'] as const,
  plum: '#0B3954', plumDeep: '#072A3F', plumSoft: '#DCE9F0',
  peach: '#3FA7D6', peachDeep: '#2B7CA6', peachSoft: '#DDF0F9',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 24, sheet: 36, pill: 999, input: 22 } as const;
export const font = { display: 'Rubik_700Bold', displayHeavy: 'Rubik_800ExtraBold', bold: 'Rubik_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 42, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 50, lineHeight: 56, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#0B3954', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.09, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#3FA7D6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.32, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#0B3954', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; railWidth: number; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 1, twoPane: false, railWidth: 64, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 620, pad: 24, columns: 2, twoPane: false, railWidth: 64, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 980, pad: 30, columns: 2, twoPane: true, railWidth: 84, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1080, pad: 36, columns: 3, twoPane: true, railWidth: 84, display: type.displayWide };
}
