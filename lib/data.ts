import type { ExpiryItem, Household, KitItem } from './types';
/** Seeded demo household, kit and expiry dates, clearly labelled DEMO in the app and clearable in Settings. */
export function seedHousehold(): Household {
  return { people: 4, days: 3, homeType: 'House', risks: ['Storm', 'Power outage'], needs: ['pet'] };
}
const K = (id: string, name: string, category: KitItem['category'], qty: number, unit: string, why: string, done: boolean): KitItem => ({ id, name, category, qty, unit, why, done, isDemo: true });
export function seedItems(): KitItem[] {
  return [
    K('demo-1', 'Drinking water', 'Water', 12, 'litres', 'One litre per person per day is the minimum for drinking alone.', true),
    K('demo-2', 'Water pouches (backup)', 'Water', 8, 'pouches', 'Sealed pouches stay safe for years and are easy to hand out.', true),
    K('demo-3', 'Collapsible water container', 'Water', 2, 'container', 'Lets you store tap water safely before a storm or outage.', false),
    K('demo-4', 'Energy bars', 'Food', 24, 'bars', 'Compact calories that need no cooking and keep for months.', true),
    K('demo-5', 'Canned meals (ready to eat)', 'Food', 12, 'cans', 'A full meal per person per day that can be eaten cold if needed.', true),
    K('demo-6', 'Dried fruit and nuts', 'Food', 4, 'packs', 'Energy and comfort food that stores well and lifts spirits.', true),
    K('demo-7', 'Peanut butter', 'Food', 2, 'jar', 'Dense calories and protein with a long shelf life.', false),
    K('demo-8', 'Pet food', 'Food', 3, 'days of food', 'Pets need their own supply so human food is never shared thin.', true),
    K('demo-9', 'Warm blankets', 'Shelter and Warmth', 5, 'blankets', 'Warmth is survival when heating fails, one per person plus a spare.', true),
    K('demo-10', 'Hand warmers', 'Shelter and Warmth', 8, 'pairs', 'Small heat for hands and boots during a freeze or outage.', false),
    K('demo-11', 'Rain ponchos', 'Shelter and Warmth', 4, 'ponchos', 'Staying dry keeps you warm and well in storm weather.', true),
    K('demo-12', 'First aid kit', 'Medical', 1, 'kit', 'Covers cuts, sprains and small injuries until help is available.', true),
    K('demo-13', 'Pain relief and fever tablets', 'Medical', 1, 'pack', 'Basic relief for headaches, fever and minor pain.', true),
    K('demo-14', 'Antiseptic wipes and plasters', 'Medical', 3, 'box', 'Clean small wounds early so they do not become bigger problems.', false),
    K('demo-15', 'Flashlights', 'Power and Light', 4, 'torches', 'One per person means nobody is left in the dark.', true),
    K('demo-16', 'Lantern (battery or solar)', 'Power and Light', 2, 'lantern', 'Lights a whole room for cooking, reading and calm evenings.', true),
    K('demo-17', 'Spare batteries', 'Power and Light', 3, 'packs', 'Torches and radios only help while their batteries last.', true),
    K('demo-18', 'Power bank (charged)', 'Power and Light', 2, 'bank', 'Keeps a phone alive for news, maps and calling family.', false),
    K('demo-19', 'Battery radio', 'Power and Light', 1, 'radio', 'Official updates when phone networks and internet are down.', true),
    K('demo-20', 'Copies of ID and insurance', 'Documents', 1, 'sealed folder', 'Paper and phone copies speed up help, housing and claims.', true),
    K('demo-21', 'Emergency contact list (paper)', 'Documents', 1, 'list', 'Works when your phone is flat or lost.', false),
    K('demo-22', 'Cash in small notes', 'Documents', 1, 'envelope', 'Card machines fail in outages; small cash keeps you moving.', false),
    K('demo-23', 'Multi tool', 'Tools', 1, 'tool', 'One tool for tins, screws, cutting and small repairs.', true),
    K('demo-24', 'Duct tape', 'Tools', 1, 'rolls', 'Seals, patches and holds almost anything in a pinch.', true),
    K('demo-25', 'Work gloves', 'Tools', 2, 'pairs', 'Protects hands clearing debris or handling rough materials.', false),
  ];
}
function isoIn(days: number): string {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().slice(0, 10);
}
export function seedExpiry(): ExpiryItem[] {
  return [
    { id: 'exp-1', name: 'Water pouches', kind: 'Water', expiresOn: isoIn(540), isDemo: true },
    { id: 'exp-2', name: 'Energy bars', kind: 'Food', expiresOn: isoIn(45), isDemo: true },
    { id: 'exp-3', name: 'First aid medication', kind: 'Medicine', expiresOn: isoIn(12), isDemo: true },
    { id: 'exp-4', name: 'Canned meals', kind: 'Food', expiresOn: isoIn(210), isDemo: true },
    { id: 'exp-5', name: 'Pain relief tablets', kind: 'Medicine', expiresOn: isoIn(5), isDemo: true },
    { id: 'exp-6', name: 'Drinking water (stored)', kind: 'Water', expiresOn: isoIn(-3), isDemo: true },
  ];
}
