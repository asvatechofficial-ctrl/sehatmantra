'use client';
// DEMO data layer: keeps everything in this browser's localStorage.
// Replace read/write here with Supabase calls (supabase/schema.sql) to go live.
import { useEffect, useSyncExternalStore } from 'react';
import { seed, day } from './seed';

const KEY = 'sehat-mantra-demo-v1';
let db = null;
let server = null;
const subs = new Set();
const serverSnap = () => (server ||= seed());

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...seed(), ...JSON.parse(raw) };
  } catch {}
  return seed();
}
const snap = () => (db ||= load());
const subscribe = (f) => (subs.add(f), () => subs.delete(f));

export function update(fn) {
  const next = structuredClone(snap());
  fn(next);
  db = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { console.warn('Storage full: change kept only until reload'); }
  subs.forEach((f) => f());
}
export function resetDemo() {
  try { localStorage.removeItem(KEY); } catch {}
  db = seed();
  subs.forEach((f) => f());
}
export function useDB() {
  const value = useSyncExternalStore(subscribe, snap, serverSnap);
  useEffect(() => { subs.forEach((f) => f()); }, []);
  return value;
}
export const uid = () => Math.random().toString(36).slice(2, 10);
export { day };

export const cleanMobile = (v) => String(v || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
export const validMobile = (v) => /^[6-9]\d{9}$/.test(cleanMobile(v));

export function addLead(lead) {
  update((d) => {
    d.leads.unshift({ id: uid(), status: 'New Lead', followUp: day(1), note: '', assignee: '', created: day(0), ...lead });
  });
}
export const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export function readImage(file, done, max = 900) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      done(c.toDataURL('image/jpeg', 0.75));
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
}

export function download(name, text, type = 'text/csv') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Quotes every cell and neutralises spreadsheet formulas typed into public forms.
export const toCSV = (rows, cols) =>
  '\ufeff' + [cols, ...rows.map((r) => cols.map((c) => r[c] ?? ''))]
    .map((row) => row.map((v) => `"${String(v).replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`).join(','))
    .join('\n');
