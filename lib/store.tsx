import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { seedExpiry, seedHousehold, seedItems } from './data';
import { buildDemoKit, readiness } from './demoKit';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import type { BuiltItem, ExpiryItem, HistoryEntry, Household, KitItem } from './types';

const ITEMS_KEY = 'readykit:items:v1';
const EXPIRY_KEY = 'readykit:expiry:v1';
const HOUSEHOLD_KEY = 'readykit:household:v1';
const HISTORY_KEY = 'readykit:history:v1';
const SEEDED_KEY = 'readykit:seeded:v1';
const HISTORY_LIMIT = 40;
export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  items: KitItem[];
  expiry: ExpiryItem[];
  household: Household;
  readyPercent: number;
  history: HistoryEntry[]; showDemoData: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  toggleItem: (id: string) => void;
  addBuiltItems: (built: BuiltItem[], household: Household, label: string) => void;
  removeItem: (id: string) => void;
  addExpiry: (name: string, kind: ExpiryItem['kind'], expiresOn: string) => void;
  removeExpiry: (id: string) => void;
  reuseHistory: (entry: HistoryEntry) => void;
  recordHistory: (title: string, refId: string | null) => void; clearHistory: () => void; clearDemoData: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<KitItem[]>([]);
  const [expiry, setExpiry] = useState<ExpiryItem[]>([]);
  const [household, setHousehold] = useState<Household>(seedHousehold());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false); const histLoadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [iRaw, eRaw, hhRaw, hRaw, seeded] = await Promise.all([AsyncStorage.getItem(ITEMS_KEY), AsyncStorage.getItem(EXPIRY_KEY), AsyncStorage.getItem(HOUSEHOLD_KEY), AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(SEEDED_KEY)]);
    const i = loadJson<KitItem[]>(iRaw);
    if (i && i.length > 0) setItems(i); else if (!seeded) { setItems(seedItems()); await AsyncStorage.setItem(SEEDED_KEY, '1'); }
    const ex = loadJson<ExpiryItem[]>(eRaw);
    if (ex && ex.length > 0) setExpiry(ex); else if (!seeded) setExpiry(seedExpiry());
    const hh = loadJson<Household>(hhRaw); if (hh) setHousehold(hh);
    loadedRef.current = true; setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []); histLoadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items)).catch(() => undefined); }, [items]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(EXPIRY_KEY, JSON.stringify(expiry)).catch(() => undefined); }, [expiry]);
  useEffect(() => { if (loadedRef.current) AsyncStorage.setItem(HOUSEHOLD_KEY, JSON.stringify(household)).catch(() => undefined); }, [household]);
  useEffect(() => { if (!histLoadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const readyPercent = useMemo(() => readiness(items), [items]);
  const showDemoData = useMemo(() => items.some((i) => i.isDemo) || expiry.some((e) => e.isDemo), [items, expiry]);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, refId: string | null) => { setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, refId }, ...prev].slice(0, HISTORY_LIMIT)); }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const toggleItem = useCallback((id: string) => { setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i))); }, []);
  const addBuiltItems: AppState['addBuiltItems'] = useCallback((built, hh, label) => {
    const fresh: KitItem[] = built.map((b) => ({ id: uid('item'), name: b.name, category: b.category, qty: b.qty, unit: b.unit, why: b.why, done: false, isDemo: false }));
    setItems(fresh); setHousehold(hh); recordHistory(`Built a kit: ${label}`, null);
  }, [recordHistory]);
  const removeItem = useCallback((id: string) => { setItems((prev) => prev.filter((i) => i.id !== id)); }, []);
  const addExpiry = useCallback((name: string, kind: ExpiryItem['kind'], expiresOn: string) => {
    const entry: ExpiryItem = { id: uid('exp'), name: name.trim() || 'Item', kind, expiresOn, isDemo: false };
    setExpiry((prev) => [...prev, entry]); recordHistory(`Tracked expiry: ${entry.name}`, entry.id);
  }, [recordHistory]);
  const removeExpiry = useCallback((id: string) => { setExpiry((prev) => prev.filter((e) => e.id !== id)); }, []);
  const reuseHistory = useCallback((entry: HistoryEntry) => {
    if (entry.title.startsWith('Built a kit: ')) {
      setHousehold((hh) => { const r = buildDemoKit(hh); setItems(r.items.map((b) => ({ id: uid('item'), name: b.name, category: b.category, qty: b.qty, unit: b.unit, why: b.why, done: false, isDemo: false }))); return hh; });
    }
  }, []);
  const clearDemoData = useCallback(() => { setItems((prev) => prev.filter((i) => !i.isDemo)); setExpiry((prev) => prev.filter((e) => !e.isDemo)); }, []);
  const value: AppState = { items, expiry, household, readyPercent, history, showDemoData, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, toggleItem, addBuiltItems, removeItem, addExpiry, removeExpiry, reuseHistory, recordHistory, clearHistory, clearDemoData };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
