import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, Field, GlassCard, PrimaryButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { daysLeft, expiryLabel, type ExpiryItem } from '@/lib/types';

const KINDS: ExpiryItem['kind'][] = ['Water', 'Food', 'Medicine'];
function tone(days: number): { bg: string; fg: string } {
  if (days < 0) return { bg: palette.errorSoft, fg: palette.error };
  if (days <= 30) return { bg: palette.warnSoft, fg: palette.warn };
  return { bg: palette.okSoft, fg: palette.ok };
}
export default function DatesScreen() {
  const { expiry, addExpiry, removeExpiry } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const sorted = [...expiry].sort((a, b) => daysLeft(a.expiresOn) - daysLeft(b.expiresOn));
  const [name, setName] = useState('');
  const [kind, setKind] = useState<ExpiryItem['kind']>('Food');
  const [date, setDate] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date.trim());
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>NOTHING EXPIRES IN SECRET</Text>
          <Text style={styles.title}>Expiry dates</Text>
          <Text style={styles.body}>Water, food and medicine in the kit, on one timeline. Anything inside 30 days, or already past its date, is flagged so you can rotate it in time.</Text>

          <View style={styles.timeline}>
            <View style={styles.line} />
            {sorted.length === 0 ? <Text style={styles.body}>Nothing tracked yet. Add your first date below.</Text> : sorted.map((e) => {
              const d = daysLeft(e.expiresOn); const t = tone(d);
              return (
                <View key={e.id} style={styles.tlRow}>
                  <View style={[styles.dot, { backgroundColor: t.fg }]} />
                  <View style={styles.tlCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tlName}>{e.name}{e.isDemo ? '  ·  DEMO' : ''}</Text>
                      <Text style={styles.tlMeta}>{e.kind} · use by {e.expiresOn}</Text>
                    </View>
                    <View style={[styles.pill, { backgroundColor: t.bg }]}><Text style={[styles.pillText, { color: t.fg }]}>{expiryLabel(d)}</Text></View>
                    <Pressable onPress={() => removeExpiry(e.id)} accessibilityRole="button" style={styles.remove}><Text style={styles.removeText}>✕</Text></Pressable>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={{ height: 8 }} />
          <GlassCard>
            <Text style={type.subtitle}>Track a new date</Text>
            <View style={{ height: 10 }} />
            <Field label="Item name" placeholder="Energy bars" value={name} onChangeText={(t) => { setName(t); setMessage(null); }} />
            <Text style={styles.fieldLabel}>KIND</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>{KINDS.map((k) => (<Chip key={k} label={k} selected={kind === k} onPress={() => setKind(k)} />))}</View>
            <Field label="Use by date (YYYY-MM-DD)" placeholder="2027-06-30" value={date} onChangeText={setDate} />
            <PrimaryButton label="Add to the timeline" disabled={!name.trim() || !validDate} onPress={() => { addExpiry(name, kind, date.trim()); setMessage(`${name.trim()} is on the timeline, ${expiryLabel(daysLeft(date.trim()))}.`); setName(''); setDate(''); }} />
            {message ? <Text style={styles.message}>{message}</Text> : null}
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 22, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.skyDeep },
  title: { fontFamily: 'Rubik_800ExtraBold', fontSize: 38, lineHeight: 44, color: palette.marine, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 8 },
  timeline: { marginTop: 20, position: 'relative' },
  line: { position: 'absolute', left: 9, top: 8, bottom: 8, width: 3, borderRadius: 2, backgroundColor: palette.marineSoft },
  tlRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dot: { width: 21, height: 21, borderRadius: 11, borderWidth: 3, borderColor: palette.ground, zIndex: 1 },
  tlCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: palette.surface, borderRadius: 18, padding: 14, marginLeft: 10 },
  tlName: { ...type.bodyStrong, color: palette.ink },
  tlMeta: { ...type.caption, color: palette.inkSoft, marginTop: 3 },
  pill: { borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 },
  pillText: { fontSize: 11, fontWeight: '800' },
  remove: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: palette.inkLight, fontSize: 14, fontWeight: '700' },
  message: { ...type.bodyStrong, color: palette.ok, marginTop: 12 },
});
