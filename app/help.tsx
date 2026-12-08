import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GhostButton, GlassCard, HubHeader, ScreenShell } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const QA = [
  { q: 'How does ReadyKit work?', a: 'You describe your household once: how many people, how many days to cover, your home type, the risks near you, and who needs extra care. ReadyKit builds a kit checklist grouped by category (Water, Food, Shelter and Warmth, Medical, Power and Light, Documents, Tools), with quantities scaled to people and days and a short why for every item. Check items off as you pack them and watch your readiness percent grow.' },
  { q: 'What do DEMO and LIVE AI mean?', a: DEMO_NOTE + ' Kits are labelled DEMO when they come from the on-device demo generator, and LIVE AI when the hosted service answers. Both use the same preparedness rules.' },
  { q: 'How does the expiry tracker help?', a: 'Add the use by dates of the water, food and medicine in your kit. The Dates screen puts them on one timeline, flags anything inside 30 days, and marks anything already expired, so you can rotate supplies before you ever need them.' },
  { q: 'Is this official emergency advice?', a: DISCLAIMER },
  { q: 'Who can see my kit?', a: 'Your kit stays on your device in this build. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
  { q: 'Do my Build choices carry over?', a: 'No. The Build form starts fresh every visit, while your history of built kits and tracked dates is saved and shown in Settings, where you can reuse or clear it at any time.' },
];
export default function HelpScreen() {
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  return (<ScreenShell><SafeAreaView style={styles.safe} edges={['top']}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}><HubHeader title="Help" current="/settings" /><Text style={styles.body}>{DISCLAIMER}</Text><View style={{ height: 12 }} />{QA.map((item) => (<View key={item.q} style={{ marginBottom: 12 }}><GlassCard><Text style={type.subtitle}>{item.q}</Text><Text style={styles.body}>{item.a}</Text></GlassCard></View>))}<GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} /></ScrollView></SafeAreaView></ScreenShell>);
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  body: { ...type.body, color: palette.body, marginTop: 6 },
});
