'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDB, update, uid, day, rupees, readImage, download } from '../lib/store';
import { useSession, setSession } from '../lib/session';
import { Brand, Field, Video, embedUrl } from './ui';
import useTilt from './useTilt';

const MEASURES = [['weight', 'Weight (kg)'], ['waist', 'Waist (cm)'], ['hip', 'Hip (cm)'], ['chest', 'Chest (cm)'], ['arms', 'Arms (cm)']];
const set = (id, k, v) => update((d) => { d.users.find((u) => u.id === id)[k] = v; });
const isPaid = (u) => u.role === 'Paid Subscriber' && u.expiry >= day(0);
const shift = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

function Chart({ points, label }) {
  if (points.length < 2) return <p>Add at least two entries to see the graph.</p>;
  const t = points.map((p) => new Date(p.date).getTime()), v = points.map((p) => p.v);
  const lo = Math.min(...v) - 1, hi = Math.max(...v) + 1;
  const x = (i) => 36 + ((t[i] - t[0]) / (t[t.length - 1] - t[0] || 1)) * 270;
  const y = (i) => 130 - ((v[i] - lo) / (hi - lo)) * 110;
  return (
    <svg viewBox="0 0 320 155" className="w-full" role="img" aria-label={`${label} from ${v[0]} to ${v[v.length - 1]}`}>
      {[20, 75, 130].map((g, i) => <g key={g}><line x1="36" x2="306" y1={g} y2={g} stroke="#ddd" /><text x="4" y={g + 3} fontSize="9">{[hi, (hi + lo) / 2, lo][i].toFixed(1)}</text></g>)}
      <polyline fill="none" stroke="#0B5D3B" strokeWidth="3" points={v.map((_, i) => `${x(i)},${y(i)}`).join(' ')} />
      {v.map((n, i) => <circle key={i} cx={x(i)} cy={y(i)} r="4" fill="#F58220"><title>{points[i].date}: {n}</title></circle>)}
      <text x="36" y="150" fontSize="9">{points[0].date}</text><text x="306" y="150" fontSize="9" textAnchor="end">{points[points.length - 1].date}</text>
    </svg>
  );
}

const mine = (d, u) => d.measurements.filter((m) => m.user === u.id).sort((a, b) => a.date.localeCompare(b.date));
function streak(d, u) {
  const done = (date) => d.checks[`${u.id}:${date}`]?.length > 0;
  let date = done(day(0)) ? day(0) : day(-1), n = 0;
  while (done(date)) { n++; date = shift(date, -1); }
  return n;
}

function ClassCard({ c, paid }) {
  return (
    <div className="card mb-3">
      <p className="h3">{c.title}</p><p>{c.date} · {c.time} · {c.batch} batch</p>
      {!paid ? <p className="mt-2">🔒 Subscribe to join live classes.</p> : /^https:\/\//.test(c.link) ? <a className="btn-primary mt-2" href={c.link} target="_blank" rel="noreferrer">Join Class</a> : <p className="mt-2">Join link will appear here.</p>}
    </div>
  );
}

function Home({ u, d, go }) {
  const m = mine(d, u);
  const today = d.classes.filter((c) => c.date === day(0));
  const week = m.filter((x) => x.date <= day(-7)).pop() || m[0];
  const last = m[m.length - 1];
  const active = [0, 1, 2, 3, 4, 5, 6].filter((n) => d.checks[`${u.id}:${day(-n)}`]?.length).length;
  return (
    <>
      <h2 className="h3">Today’s live class</h2>
      {today.length ? today.map((c) => <ClassCard key={c.id} c={c} paid={isPaid(u)} />) : <p className="card mb-3">No class today.</p>}
      <div data-tilt="8" className="card card3d"><h2 className="h3">Weekly progress report</h2>
        <p>Weight change: <b>{last && week ? (last.weight - week.weight).toFixed(1) + ' kg' : '—'}</b></p>
        <p>Consistency: <b>{active} of 7 days</b></p>
        <p>Streak: <b>{streak(d, u)} days 🔥</b></p>
        <button className="btn-primary mt-3" onClick={() => go('Tracker')}>Add measurement</button>
      </div>
    </>
  );
}

function Profile({ u }) {
  const f = (k, label, type, options) => <Field key={k} label={label} type={type} options={options} value={u[k]} onChange={(v) => set(u.id, k, v)} />;
  return <div className="card grid gap-3 sm:grid-cols-2">{f('name', 'Name')}{f('age', 'Age', 'number')}{f('gender', 'Gender', '', [['', '—'], ['female', 'Female'], ['male', 'Male']])}{f('height', 'Height (cm)', 'number')}{f('weight', 'Weight (kg)', 'number')}{f('goal', 'Goal')}{f('medical', 'Medical conditions')}{f('allergies', 'Allergies')}<p className="text-sm">Changes are saved as you type.</p></div>;
}

function Tracker({ u, d }) {
  const [f, setF] = useState({ date: day(0) });
  const [key, setKey] = useState('weight');
  const [err, setErr] = useState('');
  const m = mine(d, u);
  const points = m.filter((x) => +x[key] > 0).map((x) => ({ date: x.date, v: +x[key] }));
  const change = points.length > 1 ? ((points[points.length - 1].v - points[0].v) / points[0].v) * 100 : 0;
  const photos = d.photos[u.id] || {};
  const add = (e) => {
    e.preventDefault();
    const nums = MEASURES.map(([k]) => f[k]).filter(Boolean);
    if (!f.date || f.date > day(0) || !nums.length || nums.some((n) => !(+n > 5 && +n < 300))) return setErr('Enter a date up to today and at least one sensible value.');
    update((db) => {
      const old = db.measurements.find((x) => x.user === u.id && x.date === f.date);
      const entry = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''));
      old ? Object.assign(old, entry) : db.measurements.push({ ...entry, id: uid(), user: u.id });
    });
    setF({ date: day(0) }); setErr('');
  };
  return (
    <>
      <form onSubmit={add} className="card mb-4 grid grid-cols-2 gap-3">
        <Field label="Date" type="date" max={day(0)} value={f.date} onChange={(date) => setF((s) => ({ ...s, date }))} />
        {MEASURES.map(([k, l]) => <Field key={k} label={l} type="number" step="0.1" value={f[k] || ''} onChange={(v) => setF((s) => ({ ...s, [k]: v }))} />)}
        <button className="btn-primary col-span-2">Save entry</button>
        {err && <p role="alert" className="col-span-2 text-red-700">{err}</p>}
      </form>
      <div className="card mb-4">
        <div className="mb-2 flex flex-wrap gap-2">{MEASURES.map(([k, l]) => <button key={k} className={`chip ${key === k ? 'chip-on' : ''}`} onClick={() => setKey(k)}>{l}</button>)}</div>
        <Chart points={points} label={key} />
        {points.length > 1 && <p className="font-bold">Change since start: {change > 0 ? '+' : ''}{change.toFixed(1)}%</p>}
      </div>
      <div className="card grid grid-cols-2 gap-3">{['Before', 'After'].map((s) => <div key={s}><Field label={`${s} photo (optional)`} type="image" value={photos[s]} onChange={(v) => update((db) => { db.photos[u.id] = { ...db.photos[u.id], [s]: v }; })} /></div>)}</div>
    </>
  );
}

function Diet({ u, d }) {
  const p = d.diets.find((x) => x.id === u.diet);
  const key = `water:${u.id}:${day(0)}`;
  const glasses = d.checks[key] || 0;
  const add = (n) => update((db) => { db.checks[key] = Math.max(0, glasses + n); });
  return (
    <>
      <div className="card mb-4"><h2 className="h3">💧 Water today: {glasses} / 8 glasses</h2><div className="flex gap-2"><button className="btn-primary" onClick={() => add(1)}>+ 1 glass</button><button className="chip" onClick={() => add(-1)}>Undo</button></div></div>
      {p ? <div className="card"><h2 className="h3">{p.name} ({p.type})</h2>{[['early', 'Early morning'], ['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['snack', 'Evening snack'], ['dinner', 'Dinner']].map(([k, l]) => <p key={k} className="border-b py-2"><b>{l}:</b> {p[k]}</p>)}</div>
        : <p className="card">Your advisor has not assigned a diet plan yet.</p>}
    </>
  );
}

function Workout({ u, d }) {
  const w = d.workouts.find((x) => x.id === u.workout);
  if (!w) return <p className="card">No workout plan assigned yet.</p>;
  const key = `${u.id}:${day(0)}`;
  const done = d.checks[key] || [];
  return (
    <div className="card space-y-3"><h2 className="h3">{w.name}</h2><Video link={w.video} label="Exercise video" />
      {w.steps.split('\n').filter(Boolean).map((s) => <label key={s} className="flex items-center gap-3 border-b py-2 text-lg"><input type="checkbox" className="h-7 w-7" checked={done.includes(s)} onChange={(e) => update((db) => { db.checks[key] = e.target.checked ? [...done, s] : done.filter((x) => x !== s); })} />{s}</label>)}
      <p className="text-sm">Stop if you feel chest pain, dizziness or unusual breathlessness, and get medical help.</p>
    </div>
  );
}

function Live({ u, d }) {
  const upcoming = d.classes.filter((c) => c.date >= day(0)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const past = d.classes.filter((c) => c.recording);
  return (
    <>
      <h2 className="h3">Class schedule</h2>{upcoming.map((c) => <ClassCard key={c.id} c={c} paid={isPaid(u)} />)}
      <h2 className="h3 mt-4">Past recordings</h2>
      {!isPaid(u) ? <p className="card">🔒 Available to subscribers.</p> : past.length ? past.map((c) => <div key={c.id} className="card mb-3"><p>{c.title} · {c.date}</p>{embedUrl(c.recording) ? <Video link={c.recording} /> : <a className="link" href={c.recording} target="_blank" rel="noreferrer">Watch recording</a>}</div>) : <p className="card">No recordings yet.</p>}
    </>
  );
}

function Subscription({ u, d }) {
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const coupon = d.coupons.find((c) => c.active === 'Yes' && c.code.toUpperCase() === code.trim().toUpperCase());
  const off = coupon ? Math.min(100, Math.max(0, +coupon.percent)) : 0;
  const current = d.plans.find((p) => p.id === u.plan);
  const pay = (p) => {
    const amount = Math.round(p.price * (1 - off / 100));
    const from = u.expiry > day(0) ? u.expiry : day(0);
    const end = shift(from, { Monthly: 30, Quarterly: 90, Yearly: 365 }[p.duration] || 30);
    update((db) => {
      Object.assign(db.users.find((x) => x.id === u.id), { plan: p.id, expiry: end, role: 'Paid Subscriber' });
      db.payments.unshift({ id: 'DEMO-' + uid(), user: u.id, plan: p.name, amount, date: day(0), method: 'Demo' });
    });
    setMsg(`Simulated payment done. No money was taken. Plan active till ${end}.`);
  };
  const receipt = (p) => download(`${p.id}.txt`, `SEHAT MANTRA\nDEMO RECEIPT - NOT A VALID INVOICE\n\nRef: ${p.id}\nName: ${u.name}\nPlan: ${p.plan}\nAmount: Rs ${p.amount}\nDate: ${p.date}\n`, 'text/plain');
  return (
    <>
      <div className="card mb-4"><h2 className="h3">Active plan: {current?.name || 'Free'}</h2><p>Expiry: {u.expiry || '—'}</p></div>
      <div className="card mb-4 space-y-2"><h2 className="h3">Renew / Upgrade</h2>
        <Field label="Coupon code" value={code} onChange={setCode} />{code && <p>{coupon ? `${off}% discount applied` : 'Coupon not valid'}</p>}
        {d.plans.map((p) => <button key={p.id} className="btn-primary w-full" onClick={() => pay(p)}>{p.name} – {rupees(Math.round(p.price * (1 - off / 100)))} (demo pay)</button>)}
        {msg && <p role="status" className="font-semibold">{msg}</p>}
      </div>
      <div className="card"><h2 className="h3">Payment history</h2>{d.payments.filter((p) => p.user === u.id).map((p) => <p key={p.id} className="border-b py-2">{p.date} · {p.plan} · {rupees(p.amount)} <button className="link" onClick={() => receipt(p)}>Download demo receipt</button></p>)}</div>
    </>
  );
}

function Alerts({ u, d }) {
  const list = d.notifications.filter((n) => n.user === u.id);
  return <div className="card"><h2 className="h3">Notifications</h2>{list.map((n) => <p key={n.id} className="border-b py-2">{n.text}<br /><span className="text-sm">{n.date}</span></p>)}{!list.length && <p>Nothing new.</p>}
    {d.analyses.filter((a) => a.user === u.id).map((a) => <p key={a.id} className="py-1">Saved result: {a.summary} ({a.date})</p>)}</div>;
}

function Trainer({ u, d }) {
  const clients = d.users.filter((x) => x.role !== 'Trainer' && x.trainer === u.trainerId);
  return (
    <>
      <h2 className="h3">My clients</h2>
      {clients.map((c) => <div key={c.id} className="card mb-3"><p className="h3">{c.name}</p><p>Goal: {c.goal || '—'} · Medical: {c.medical || '—'} · Allergies: {c.allergies || '—'}</p>
        <div className="grid grid-cols-2 gap-2"><Field label="Diet plan" options={[['', '—'], ...d.diets.map((x) => [x.id, x.name])]} value={c.diet} onChange={(v) => set(c.id, 'diet', v)} /><Field label="Workout" options={[['', '—'], ...d.workouts.map((x) => [x.id, x.name])]} value={c.workout} onChange={(v) => set(c.id, 'workout', v)} /></div></div>)}
      <h2 className="h3">My classes</h2>{d.classes.filter((c) => c.trainer === u.trainerId).map((c) => <ClassCard key={c.id} c={c} paid />)}
    </>
  );
}

const TABS = { Home, Profile, Tracker, Diet, Workout, Live, Plan: Subscription, Alerts };

export default function Dashboard() {
  const d = useDB();
  const u = useSession();
  const [tab, go] = useState('Home');
  useTilt();
  if (!u) return <div className="grid min-h-screen place-items-center"><Link className="btn-primary" href="/login">Please log in</Link></div>;
  const trainer = u.role === 'Trainer';
  const View = trainer ? Trainer : TABS[tab];
  return (
    <div className="mx-auto max-w-2xl p-3 pb-28">
      <header className="mb-3 flex items-center justify-between"><Brand /><button className="link" onClick={() => setSession(null)}>Logout</button></header>
      <h1 className="h2">Namaste, {u.name} 🙏</h1>
      {!trainer && <nav className="mb-4 flex flex-wrap gap-2">{Object.keys(TABS).map((t) => <button key={t} className={`chip ${tab === t ? 'chip-on' : ''}`} aria-current={tab === t} onClick={() => go(t)}>{t}</button>)}</nav>}
      <View u={u} d={d} go={go} />
    </div>
  );
}
