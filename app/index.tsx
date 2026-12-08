import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { DemoBadge, LanternRefresh, PrimaryButton, ReadinessBar, ScreenShell } from '@/components/ui';
import { groupByCategory } from '@/lib/demoKit';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { CATEGORY_COLORS, DISCLAIMER, NEED_LABELS, type KitItem } from '@/lib/types';

function ItemRow({ item }: { item: KitItem }) {
  const { toggleItem } = useApp(); const router = useRouter();
  return (
    <View style={styles.row}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleItem(item.id); }} accessibilityRole="checkbox" accessibilityState={{ checked: item.done }} style={[styles.check, item.done && styles.checkDone]}>
        <Text style={styles.checkMark}>{item.done ? '✓' : ''}</Text>
      </Pressable>
      <Pressable style={{ flex: 1 }} onPress={() => router.push(`/item/${item.id}` as never)} accessibilityRole="button">
        <Text style={[styles.rowName, item.done && styles.strike]}>{item.name}</Text>
        <Text style={styles.rowMeta}>{item.qty} {item.unit} · tap for why it matters</Text>
      </Pressable>
    </View>
  );
}

export default function KitScreen() {
  const { items, household, readyPercent, showDemoData } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth, twoPane } = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const groups = groupByCategory(items);
  const done = items.filter((i) => i.done).length;
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const needsText = household.needs.length ? household.needs.map((n) => NEED_LABELS[n]).join(' · ') : 'No special needs';
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.sky} />}
          contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>READYKIT · FIELD KIT</Text>
              <Text style={styles.heroLabel}>Kit readiness</Text>
              <Text style={styles.heroNumber}>{readyPercent}%</Text>
              <Text style={styles.heroSub}>{done} of {items.length} items packed and ready</Text>
              {showDemoData ? <View style={{ marginTop: 8 }}><DemoBadge /></View> : null}
            </View>
            <LanternRefresh active={refreshing} onPress={onRefresh} />
          </View>
          <ReadinessBar percent={readyPercent} />

          <View style={styles.houseStrip}>
            <Text style={styles.houseText}>{household.people} people · {household.days} days · {household.homeType}</Text>
            <Text style={styles.houseSub}>{household.risks.length ? household.risks.join(' · ') : 'No risks picked'} — {needsText}</Text>
          </View>

          {items.length === 0 ? (
            <View style={styles.card}>
              <Text style={type.subtitle}>Your kit is empty</Text>
              <Text style={styles.body}>Tell ReadyKit about your household and it will build a personal kit checklist, scaled to your people and days.</Text>
              <View style={{ height: 12 }} />
              <PrimaryButton label="Build my kit" onPress={() => router.push('/build')} />
            </View>
          ) : (
            <View style={twoPane ? styles.twoPane : undefined}>
              {groups.map((g) => (
                <View key={g.category} style={[styles.card, twoPane && styles.paneCard]}>
                  <View style={[styles.spine, { backgroundColor: CATEGORY_COLORS[g.category] }]} />
                  <View style={{ flex: 1, paddingLeft: 12 }}>
                    <View style={styles.cardHead}>
                      <Text style={styles.cardTitle}>{g.category}</Text>
                      <Text style={styles.cardCount}>{g.items.filter((i) => i.done).length}/{g.items.length} packed</Text>
                    </View>
                    {g.items.map((item) => (<ItemRow key={item.id} item={item} />))}
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 16 }} />
          <PrimaryButton label="Build or rebuild my kit" onPress={() => router.push('/build')} />
          <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 22, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  heroRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  kicker: { ...type.label, color: palette.skyDeep },
  heroLabel: { ...type.caption, color: palette.inkLight, marginTop: 10, textTransform: 'uppercase' },
  heroNumber: { fontFamily: 'Rubik_800ExtraBold', fontSize: 64, lineHeight: 70, color: palette.marine },
  heroSub: { ...type.body, color: palette.body },
  houseStrip: { marginTop: 18, backgroundColor: palette.marine, borderRadius: 20, padding: 16 },
  houseText: { ...type.bodyStrong, color: '#FFFFFF' },
  houseSub: { ...type.caption, color: '#BFD9E8', marginTop: 5 },
  twoPane: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  paneCard: { width: '48%', flexGrow: 1 },
  card: { flexDirection: 'row', backgroundColor: palette.sandCard, borderRadius: 24, padding: 16, marginTop: 16, ...shadows.card },
  spine: { width: 6, borderRadius: 3 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardTitle: { ...type.subtitle, color: palette.ink },
  cardCount: { ...type.caption, color: palette.skyDeep },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, minHeight: 48 },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: palette.marine, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surface },
  checkDone: { backgroundColor: palette.marine },
  checkMark: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  rowName: { ...type.bodyStrong, color: palette.ink },
  strike: { textDecorationLine: 'line-through', color: palette.inkLight },
  rowMeta: { ...type.caption, color: palette.inkSoft, marginTop: 2 },
  body: { ...type.body, color: palette.body, marginTop: 8 },
  disclaimer: { ...type.caption, color: palette.inkLight, marginTop: 18, lineHeight: 18 },
});
