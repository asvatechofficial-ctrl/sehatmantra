'use client';
// DEMO session only. Production: Supabase Auth with server-side checks.
import { useSyncExternalStore } from 'react';
import { useDB } from './store';

let id = null, ready = false;
const subs = new Set();
const get = () => {
  if (!ready) { ready = true; try { id = sessionStorage.getItem('sm-user'); } catch {} }
  return id;
};
export function setSession(next) {
  id = next; ready = true;
  try { next ? sessionStorage.setItem('sm-user', next) : sessionStorage.removeItem('sm-user'); } catch {}
  subs.forEach((f) => f());
}
export function useSession() {
  const { users } = useDB();
  const current = useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), get, () => null);
  return users.find((u) => u.id === current && u.status !== 'Blocked') || null;
}
