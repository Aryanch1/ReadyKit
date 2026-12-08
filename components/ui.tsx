import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { LanternMark } from '@/lib/icons';
import { palette, radii, shadows, type, useResponsive } from '@/lib/theme';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard white plate on Android. */
export function GlassCard({ children, style, tint = 'light' }: { children: React.ReactNode; style?: ViewStyle; tint?: 'light' | 'dark' }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={tint === 'dark' ? 40 : 18} tint={tint} style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={[palette.sky, palette.marine]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); onPress(); }}
        accessibilityRole="button" style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
/** Lantern refresh motif: the lantern fills with light while refreshing; on web a header button triggers the same animation. */
export function LanternRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const fill = useSharedValue(0);
  useEffect(() => {
    if (active) { fill.value = withRepeat(withTiming(1, { duration: 900 }), -1, true); }
    else { fill.value = withTiming(0, { duration: 250 }); }
  }, [active, fill]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: 1 + fill.value * 0.08 }], opacity: 0.75 + fill.value * 0.25 }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh kit">
      <Animated.View style={[styles.refreshWrap, animated]}>
        <LanternMark size={40} fill={active ? 1 : 0.33} />
      </Animated.View>
    </Pressable>
  );
}
/** Segmented readiness bar: 10 segments fill with the readiness percent. Deliberately NOT a progress ring. */
export function ReadinessBar({ percent }: { percent: number }) {
  const filled = Math.round(percent / 10);
  return (
    <View style={{ flexDirection: 'row', gap: 4, marginTop: 12 }} accessibilityLabel={`Readiness ${percent} percent`}>
      {Array.from({ length: 10 }).map((_, i) => (
        <View key={i} style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: i < filled ? palette.sky : palette.marineSoft }} />
      ))}
    </View>
  );
}
/** LEFT ICON RAIL navigation: a narrow marine rail with a glyph and a tiny label per destination, content to the right. Deliberately NOT a bottom tab bar. */
const TABS = [
  { label: 'Kit', glyph: '▣', path: '/' },
  { label: 'Build', glyph: '✚', path: '/build' },
  { label: 'Dates', glyph: '◷', path: '/dates' },
  { label: 'Settings', glyph: '⚙', path: '/settings' },
] as const;
export function RailNav() {
  const router = useRouter(); const pathname = usePathname();
  const { railWidth } = useResponsive();
  return (
    <View style={[styles.rail, { width: railWidth }]}>
      <View style={{ alignItems: 'center', marginBottom: 18 }}><LanternMark size={34} fill={0.66} /></View>
      {TABS.map((t) => {
        const activeTab = pathname === t.path || (t.path === '/' && pathname.startsWith('/item'));
        return (
          <Pressable key={t.path} onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(t.path as never); }} accessibilityRole="button" style={styles.railItem}>
            <View style={[styles.railPill, activeTab && styles.railPillActive]}>
              <Text style={[styles.railGlyph, activeTab && styles.railGlyphActive]}>{t.glyph}</Text>
            </View>
            <Text style={[styles.railLabel, activeTab && styles.railLabelActive]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
export function TabBar() { return <RailNav />; }
export function DemoBadge() { return <Badge label="DEMO" tone="demo" />; }
export function LiveBadge() { return <Badge label="LIVE AI" tone="live" />; }
export function BouncingDots() {
  const d1 = useSharedValue(0); const d2 = useSharedValue(0); const d3 = useSharedValue(0);
  useEffect(() => {
    d1.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
    d2.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
    d3.value = withRepeat(withTiming(1, { duration: 420 }), -1, true);
  }, [d1, d2, d3]);
  const s1 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d1.value }] }));
  const s2 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d2.value }] }));
  const s3 = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * d3.value }] }));
  return (
    <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', paddingVertical: 14 }}>
      {[s1, s2, s3].map((s, i) => (<Animated.View key={i} style={[s, { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.sky }]} />))}
    </View>
  );
}
/** Simple inner-screen header with a back button and title. */
export function HubHeader({ title }: { title: string; current?: string }) {
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: palette.marineSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 18, color: palette.marine, fontWeight: '800' }}>{'<'}</Text>
      </Pressable>
      <Text style={{ ...type.title, color: palette.ink }}>{title}</Text>
    </View>
  );
}
/** Shell with the left rail: rail fixed on the left, screen content fills the rest. */
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return <View style={{ flex: 1, flexDirection: 'row', backgroundColor: palette.ground }}><RailNav /><View style={{ flex: 1 }}>{children}</View></View>;
}
const styles = StyleSheet.create({
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' },
  glassInner: { padding: 18 },
  primaryButton: { borderRadius: radii.pill, paddingVertical: 15, paddingHorizontal: 26, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  ghostButton: { borderRadius: radii.pill, paddingVertical: 13, paddingHorizontal: 22, alignItems: 'center', backgroundColor: palette.marineSoft },
  ghostButtonText: { color: palette.marine, fontSize: 15, fontWeight: '700' },
  chip: { borderRadius: radii.pill, paddingVertical: 9, paddingHorizontal: 16, marginRight: 8, marginBottom: 8 },
  chipSelected: { backgroundColor: palette.marine },
  chipPlain: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line },
  chipText: { fontSize: 13, fontWeight: '700' },
  chipTextSelected: { color: '#FFFFFF' },
  chipTextPlain: { color: palette.inkSoft },
  fieldWrap: { marginBottom: 14 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 7, textTransform: 'uppercase' },
  fieldInput: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: palette.ink },
  sectionTitle: { ...type.subtitle, color: palette.ink, marginTop: 22, marginBottom: 10 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 },
  badgeDemo: { backgroundColor: palette.warnSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', color: palette.ink, letterSpacing: 0.6 },
  refreshWrap: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.skySoft, alignItems: 'center', justifyContent: 'center' },
  rail: { backgroundColor: palette.marine, paddingTop: 26, paddingBottom: 18, alignItems: 'center' },
  railItem: { alignItems: 'center', marginBottom: 20, minHeight: 56 },
  railPill: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  railPillActive: { backgroundColor: palette.sky },
  railGlyph: { color: '#BFD9E8', fontSize: 19, fontWeight: '800' },
  railGlyphActive: { color: '#FFFFFF' },
  railLabel: { color: '#8FB3C7', fontSize: 10, fontWeight: '700', marginTop: 3, letterSpacing: 0.4 },
  railLabelActive: { color: '#FFFFFF' },
});
