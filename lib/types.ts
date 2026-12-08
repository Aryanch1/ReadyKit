/** ReadyKit types: emergency kit items grouped by category, household profile, expiry tracking, history. */
export type Category = 'Water' | 'Food' | 'Shelter and Warmth' | 'Medical' | 'Power and Light' | 'Documents' | 'Tools';
export const CATEGORIES: Category[] = ['Water', 'Food', 'Shelter and Warmth', 'Medical', 'Power and Light', 'Documents', 'Tools'];
export const CATEGORY_COLORS: Record<Category, string> = {
  Water: '#3FA7D6',
  Food: '#E8873A',
  'Shelter and Warmth': '#7A5C9E',
  Medical: '#C44536',
  'Power and Light': '#D9A441',
  Documents: '#2E7D5B',
  Tools: '#546A7B',
};
export type Risk = 'Storm' | 'Flood' | 'Power outage' | 'Earthquake' | 'Wildfire' | 'Winter freeze';
export const RISKS: Risk[] = ['Storm', 'Flood', 'Power outage', 'Earthquake', 'Wildfire', 'Winter freeze'];
export type Need = 'baby' | 'olderAdult' | 'pet' | 'medication';
export const NEED_LABELS: Record<Need, string> = { baby: 'Baby in the home', olderAdult: 'Older adult', pet: 'Pet', medication: 'Medication needs' };
export interface Household { people: number; days: number; homeType: string; risks: Risk[]; needs: Need[]; }
export interface KitItem { id: string; name: string; category: Category; qty: number; unit: string; why: string; done: boolean; isDemo: boolean; }
export interface BuiltItem { name: string; category: Category; qty: number; unit: string; why: string; }
export interface KitResult { items: BuiltItem[]; note: string; source: 'live' | 'demo'; }
export interface ExpiryItem { id: string; name: string; kind: 'Water' | 'Food' | 'Medicine'; expiresOn: string; isDemo: boolean; }
export interface HistoryEntry { id: string; at: number; title: string; refId: string | null; }
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export const DISCLAIMER = 'General preparedness information only. Follow official local guidance in a real emergency and call your local emergency number for help now.';
export const DEMO_NOTE = 'A demo household and kit are shown so you can see how ReadyKit works. They are labelled DEMO and can be cleared in Settings.';
export function daysLeft(expiresOn: string, now: number = Date.now()): number {
  const d = new Date(expiresOn + 'T12:00:00');
  return Math.ceil((d.getTime() - now) / 86400000);
}
export function expiryLabel(days: number): string {
  if (days < 0) return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return 'Expires today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}
