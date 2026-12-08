import { Platform } from 'react-native';
import { API_BASE } from './config';
import { buildDemoKit } from './demoKit';
import type { Household, KitResult } from './types';
/**
 * ReadyKit AI client. The Python backend serves POST /api/kit and returns
 * a `source` of "live" or "demo". When it does not answer, the call falls
 * back to the on-device demo generator in lib/demoKit.ts and is labelled
 * DEMO, so the helper always works and demo output is never shown as live.
 */
function baseUrl(): string { if (API_BASE) return API_BASE; if (Platform.OS === 'web') return ''; return ''; }
export function backendConfigured(): boolean { return baseUrl().length > 0 || Platform.OS === 'web'; }
async function postJson(path: string, body: unknown, timeoutMs = 12000): Promise<unknown | null> {
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl()}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
    if (!res.ok) return null; return (await res.json()) as unknown;
  } catch { return null; } finally { clearTimeout(timer); }
}
export async function fetchKit(household: Household): Promise<KitResult> {
  const data = (await postJson('/api/kit', { people: household.people, days: household.days, homeType: household.homeType, risks: household.risks, needs: household.needs })) as { items?: KitResult['items']; note?: string; source?: string } | null;
  if (data && Array.isArray(data.items) && data.items.length > 0) {
    return { items: data.items, note: data.note ?? '', source: data.source === 'live' ? 'live' : 'demo' };
  }
  return buildDemoKit(household);
}
