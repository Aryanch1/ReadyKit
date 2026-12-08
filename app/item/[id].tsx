import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DemoBadge, GhostButton, PrimaryButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { CATEGORY_COLORS, DISCLAIMER } from '@/lib/types';

/** Full-screen takeover detail: the item fills the screen, no card chrome. */
export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, toggleItem, removeItem } = useApp(); const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  const item = items.find((i) => i.id === id);
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <GhostButton label="< Back to my kit" onPress={() => router.push('/')} />
          {!item ? (
            <View style={{ marginTop: 24 }}>
              <Text style={styles.name}>This item is no longer in your kit</Text>
              <Text style={styles.body}>It may have been removed, or the kit was rebuilt.</Text>
              <View style={{ height: 14 }} />
              <PrimaryButton label="Back to my kit" onPress={() => router.push('/')} />
            </View>
          ) : (
            <View style={{ marginTop: 20 }}>
              <View style={[styles.spine, { backgroundColor: CATEGORY_COLORS[item.category] }]} />
              <Text style={styles.meta}>{item.category}</Text>
              <Text style={styles.name}>{item.name}</Text>
              {item.isDemo ? <View style={{ marginTop: 10 }}><DemoBadge /></View> : null}
              <Text style={styles.big}>{item.qty} {item.unit}</Text>
              <Text style={styles.whyLabel}>WHY IT IS IN THE KIT</Text>
              <Text style={styles.why}>{item.why}</Text>
              <Text style={styles.body}>Status: {item.done ? 'Packed and ready' : 'Still to pack'}</Text>
              <View style={{ height: 18 }} />
              <PrimaryButton label={item.done ? 'Mark as not packed' : 'Mark as packed'} onPress={() => toggleItem(item.id)} />
              <View style={{ height: 10 }} />
              <GhostButton label="Remove from kit" onPress={() => { removeItem(item.id); router.push('/'); }} />
              <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 22, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  spine: { width: 56, height: 8, borderRadius: 4, marginBottom: 16 },
  name: { fontFamily: 'Rubik_800ExtraBold', fontSize: 36, lineHeight: 42, color: palette.marine },
  meta: { ...type.caption, color: palette.skyDeep, textTransform: 'uppercase', marginBottom: 8 },
  big: { fontFamily: 'Rubik_800ExtraBold', fontSize: 48, lineHeight: 54, color: palette.marine, marginTop: 16 },
  whyLabel: { ...type.label, color: palette.inkSoft, marginTop: 20 },
  why: { fontSize: 17, lineHeight: 26, color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 12 },
  disclaimer: { ...type.caption, color: palette.inkLight, marginTop: 22, lineHeight: 18 },
});
