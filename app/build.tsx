import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, BouncingDots, Chip, GlassCard, PrimaryButton, ScreenShell } from '@/components/ui';
import { fetchKit } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, NEED_LABELS, RISKS, type Household, type KitResult, type Need, type Risk } from '@/lib/types';

const HOME_TYPES = ['House', 'Apartment', 'Mobile home', 'Rural home'];
export default function BuildScreen() {
  const { addBuiltItems, household: saved } = useApp(); const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  // Selections start fresh every visit: the form opens on the demo household shape, never on a saved draft.
  const [people, setPeople] = useState(saved.people || 4);
  const [days, setDays] = useState(saved.days || 3);
  const [homeType, setHomeType] = useState(saved.homeType || 'House');
  const [risks, setRisks] = useState<Risk[]>([]);
  const [needs, setNeeds] = useState<Need[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<KitResult | null>(null);
  const [added, setAdded] = useState(false);
  const household: Household = { people, days, homeType, risks, needs };
  const toggleRisk = (r: Risk) => setRisks((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  const toggleNeed = (n: Need) => setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  const run = async () => {
    setBusy(true); setAdded(false);
    const r = await fetchKit(household);
    setResult(r); setBusy(false);
  };
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>PACK FOR YOUR HOUSEHOLD</Text>
          <Text style={styles.title}>Build my kit</Text>
          <Text style={styles.body}>Tell ReadyKit who is at home, how many days to cover, and what could happen near you. It builds a checklist grouped by category, with quantities scaled to people and days and a short why for every item.</Text>
          <View style={{ height: 14 }} />
          <Text style={styles.fieldLabel}>HOW MANY PEOPLE?</Text>
          <View style={styles.chipRow}>{[1, 2, 3, 4, 5, 6, 8].map((n) => (<Chip key={n} label={`${n}`} selected={people === n} onPress={() => setPeople(n)} />))}</View>
          <Text style={styles.fieldLabel}>HOW MANY DAYS?</Text>
          <View style={styles.chipRow}>{[1, 2, 3, 5, 7, 14].map((n) => (<Chip key={n} label={`${n}`} selected={days === n} onPress={() => setDays(n)} />))}</View>
          <Text style={styles.fieldLabel}>HOME TYPE</Text>
          <View style={styles.chipRow}>{HOME_TYPES.map((h) => (<Chip key={h} label={h} selected={homeType === h} onPress={() => setHomeType(h)} />))}</View>
          <Text style={styles.fieldLabel}>RISKS NEAR YOU</Text>
          <View style={styles.chipRow}>{RISKS.map((r) => (<Chip key={r} label={r} selected={risks.includes(r)} onPress={() => toggleRisk(r)} />))}</View>
          <Text style={styles.fieldLabel}>WHO NEEDS EXTRA CARE?</Text>
          {(Object.keys(NEED_LABELS) as Need[]).map((n) => (
            <View key={n} style={styles.switchRow}>
              <Text style={styles.switchLabel}>{NEED_LABELS[n]}</Text>
              <Switch value={needs.includes(n)} onValueChange={() => toggleNeed(n)} trackColor={{ true: palette.marine, false: palette.muted }} thumbColor="#FFFFFF" />
            </View>
          ))}
          <View style={{ height: 8 }} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Build my kit" onPress={() => { void run(); }} />}
          {result ? (
            <View style={{ marginTop: 18 }}>
              <GlassCard>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={type.subtitle}>{result.items.length} items in your kit</Text>
                  <Badge label={result.source === 'live' ? 'LIVE AI' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
                </View>
                <Text style={styles.body}>{result.note}</Text>
                {result.items.map((i) => (
                  <View key={i.name} style={styles.row}>
                    <Text style={styles.rowName}>{i.name}</Text>
                    <Text style={styles.rowMeta}>{i.category} · {i.qty} {i.unit}</Text>
                  </View>
                ))}
                <View style={{ height: 12 }} />
                {added ? <><Text style={styles.added}>Added to your kit. Find it under Kit, grouped by category, and check items off as you pack.</Text><View style={{ marginTop: 10 }}><PrimaryButton label="See my kit" onPress={() => router.push('/')} /></View></> : (
                  <PrimaryButton label="Add this kit to my checklist" onPress={() => { addBuiltItems(result.items, household, `${people} people, ${days} days`); setAdded(true); }} />
                )}
              </GlassCard>
            </View>
          ) : null}
          <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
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
  fieldLabel: { ...type.label, color: palette.inkSoft, marginBottom: 8, marginTop: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, backgroundColor: palette.surface, borderRadius: 16, paddingHorizontal: 14, marginBottom: 8 },
  switchLabel: { ...type.bodyStrong, color: palette.ink },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 10 },
  rowName: { ...type.bodyStrong, color: palette.ink, flex: 1 },
  rowMeta: { ...type.caption, color: palette.inkSoft },
  added: { ...type.bodyStrong, color: palette.ok },
  disclaimer: { ...type.caption, color: palette.inkLight, marginTop: 18, lineHeight: 18 },
});
