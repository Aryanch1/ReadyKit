import type { BuiltItem, Category, Household, KitResult } from './types';
/**
 * ReadyKit on-device demo kit generator. Mirrors the Python backend in
 * api/kit.py so the app works fully offline and demo output is honest,
 * labelled DEMO, and built from fixed preparedness rules — quantities
 * scale with people x days, and risks/needs add or adjust items.
 */
interface Rule { name: string; category: Category; unit: string; why: string; base: number; perPersonDay?: number; perPerson?: number; perDay?: number; risks?: string[]; needs?: string[]; }
const R = (name: string, category: Category, unit: string, why: string, extra: Partial<Rule>): Rule => ({ name, category, unit, why, base: 0, ...extra });
const RULES: Rule[] = [
  R('Drinking water', 'Water', 'litres', 'One litre per person per day is the minimum for drinking alone.', { perPersonDay: 1 }),
  R('Water pouches (backup)', 'Water', 'pouches', 'Sealed pouches stay safe for years and are easy to hand out.', { perPerson: 2 }),
  R('Collapsible water container', 'Water', 'container', 'Lets you store tap water safely before a storm or outage.', { base: 1, perDay: 0.2 }),
  R('Water purification tablets', 'Water', 'pack', 'Makes uncertain water safer to drink when supplies run low.', { base: 1, risks: ['Flood', 'Earthquake'] }),
  R('Energy bars', 'Food', 'bars', 'Compact calories that need no cooking and keep for months.', { perPersonDay: 2 }),
  R('Canned meals (ready to eat)', 'Food', 'cans', 'A full meal per person per day that can be eaten cold if needed.', { perPersonDay: 1 }),
  R('Dried fruit and nuts', 'Food', 'packs', 'Energy and comfort food that stores well and lifts spirits.', { perPerson: 1 }),
  R('Peanut butter', 'Food', 'jar', 'Dense calories and protein with a long shelf life.', { base: 1, perPerson: 0.25 }),
  R('Baby formula and food', 'Food', 'packs', 'Babies cannot wait for shops to reopen; keep several days ready.', { base: 6, needs: ['baby'] }),
  R('Pet food', 'Food', 'days of food', 'Pets need their own supply so human food is never shared thin.', { perDay: 1, needs: ['pet'] }),
  R('Warm blankets', 'Shelter and Warmth', 'blankets', 'Warmth is survival when heating fails, one per person plus a spare.', { perPerson: 1, base: 1 }),
  R('Emergency sleeping bags', 'Shelter and Warmth', 'bags', 'Rated bags keep body heat in through a cold night.', { perPerson: 1, risks: ['Winter freeze', 'Earthquake'] }),
  R('Hand warmers', 'Shelter and Warmth', 'pairs', 'Small heat for hands and boots during a freeze or outage.', { perPerson: 2, risks: ['Winter freeze', 'Power outage'] }),
  R('Rain ponchos', 'Shelter and Warmth', 'ponchos', 'Staying dry keeps you warm and well in storm weather.', { perPerson: 1, risks: ['Storm', 'Flood'] }),
  R('Two person tent', 'Shelter and Warmth', 'tent', 'Shelter if the home is damaged or you must leave quickly.', { base: 1, risks: ['Earthquake', 'Wildfire', 'Flood'] }),
  R('First aid kit', 'Medical', 'kit', 'Covers cuts, sprains and small injuries until help is available.', { base: 1 }),
  R('Prescription medication reserve', 'Medical', 'days of supply', 'A reserve bridges pharmacy closures; rotate it before it expires.', { perDay: 1, needs: ['medication'] }),
  R('Pain relief and fever tablets', 'Medical', 'pack', 'Basic relief for headaches, fever and minor pain.', { base: 1 }),
  R('Antiseptic wipes and plasters', 'Medical', 'box', 'Clean small wounds early so they do not become bigger problems.', { base: 1, perPerson: 0.5 }),
  R('Dust masks', 'Medical', 'masks', 'Protects lungs from dust and smoke after damage or fire.', { perPerson: 2, risks: ['Wildfire', 'Earthquake'] }),
  R('Nappies and wipes', 'Medical', 'packs', 'Hygiene for babies when water and laundry are limited.', { base: 3, needs: ['baby'] }),
  R('Flashlights', 'Power and Light', 'torches', 'One per person means nobody is left in the dark.', { perPerson: 1 }),
  R('Lantern (battery or solar)', 'Power and Light', 'lantern', 'Lights a whole room for cooking, reading and calm evenings.', { base: 1, perPerson: 0.5 }),
  R('Spare batteries', 'Power and Light', 'packs', 'Torches and radios only help while their batteries last.', { base: 2, perDay: 0.3 }),
  R('Power bank (charged)', 'Power and Light', 'bank', 'Keeps a phone alive for news, maps and calling family.', { base: 1, perPerson: 0.5 }),
  R('Battery radio', 'Power and Light', 'radio', 'Official updates when phone networks and internet are down.', { base: 1 }),
  R('Copies of ID and insurance', 'Documents', 'sealed folder', 'Paper and phone copies speed up help, housing and claims.', { base: 1 }),
  R('Emergency contact list (paper)', 'Documents', 'list', 'Works when your phone is flat or lost.', { base: 1 }),
  R('Cash in small notes', 'Documents', 'envelope', 'Card machines fail in outages; small cash keeps you moving.', { base: 1 }),
  R('House and car spare keys', 'Documents', 'set', 'A spare set with the kit avoids being locked out in a rush.', { base: 1 }),
  R('Multi tool', 'Tools', 'tool', 'One tool for tins, screws, cutting and small repairs.', { base: 1 }),
  R('Wrench for gas and water shutoff', 'Tools', 'wrench', 'Lets you shut off leaking utilities safely after a quake.', { base: 1, risks: ['Earthquake'] }),
  R('Duct tape', 'Tools', 'rolls', 'Seals, patches and holds almost anything in a pinch.', { base: 1 }),
  R('Work gloves', 'Tools', 'pairs', 'Protects hands clearing debris or handling rough materials.', { perPerson: 0.5, base: 1 }),
  R('Rope (10 m)', 'Tools', 'coil', 'Ties down, carries, dries and secures in many situations.', { base: 1 }),
  R('Whistle', 'Tools', 'whistles', 'A whistle carries far and never runs out of battery.', { perPerson: 1, risks: ['Earthquake', 'Flood'] }),
];
export function buildDemoKit(household: Household): KitResult {
  const people = Math.max(1, Math.min(20, Math.round(household.people || 1)));
  const days = Math.max(1, Math.min(30, Math.round(household.days || 1)));
  const risks = household.risks ?? [];
  const needs = household.needs ?? [];
  const items: BuiltItem[] = [];
  for (const rule of RULES) {
    if (rule.risks && !rule.risks.some((r) => risks.includes(r as Household['risks'][number]))) continue;
    if (rule.needs && !rule.needs.some((n) => needs.includes(n as Household['needs'][number]))) continue;
    const qty = Math.max(1, Math.ceil((rule.base ?? 0) + (rule.perPersonDay ?? 0) * people * days + (rule.perPerson ?? 0) * people + (rule.perDay ?? 0) * days));
    items.push({ name: rule.name, category: rule.category, qty, unit: rule.unit, why: rule.why });
  }
  const riskText = risks.length ? ` Planned for: ${risks.join(', ')}.` : '';
  const note = `A ${days} day kit for ${people} ${people === 1 ? 'person' : 'people'} in a ${household.homeType || 'home'}.${riskText} Quantities scale with people and days; check items off as you pack them.`;
  return { items, note, source: 'demo' };
}
export function readiness(items: { done: boolean }[]): number {
  if (items.length === 0) return 0;
  return Math.round((items.filter((i) => i.done).length / items.length) * 100);
}
export function groupByCategory<T extends { category: Category }>(items: T[]): { category: Category; items: T[] }[] {
  const order: Category[] = ['Water', 'Food', 'Shelter and Warmth', 'Medical', 'Power and Light', 'Documents', 'Tools'];
  return order.map((category) => ({ category, items: items.filter((i) => i.category === category) })).filter((g) => g.items.length > 0);
}
