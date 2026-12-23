'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDB, update, resetDemo, rupees, day, download, toCSV } from '../lib/store';
import { Brand, Field } from './ui';
import { TOOLS } from './Tools';
import Crud from './Crud';
import Analysis from './Analysis';
import useTilt from './useTilt';

export const STATUSES = ['New Lead', 'Contacted', 'Interested', 'Demo Booked', 'Joined', 'Not Interested'];
const open = (l) => !['Joined', 'Not Interested'].includes(l.status);
const daysLeft = (date) => Math.round((new Date(date) - new Date(day(0))) / 864e5);
const wa = (mobile, text) => `https://wa.me/91${mobile}?text=${encodeURIComponent(text)}`;
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);

function Stat({ label, value, onClick }) {
  return <button onClick={onClick} data-tilt="12" className="card card3d text-left"><span className="block text-sm">{label}</span><span className="font-head text-3xl font-bold text-deep">{value}</span></button>;
}

function Dashboard({ go }) {
  const d = useDB();
  const active = d.users.filter((u) => u.expiry && daysLeft(u.expiry) >= 0).length;
  const due = d.leads.filter((l) => open(l) && l.followUp && l.followUp <= day(0));
  const held = d.classes.filter((c) => c.attended > 0);
  const att = held.length ? Math.round((100 * held.reduce((s, c) => s + +c.attended, 0)) / held.reduce((s, c) => s + +c.enrolled, 0)) : 0;
  return (
    <>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Total Users" value={d.users.length} onClick={() => go('Users')} />
        <Stat label="Active Subscribers" value={active} onClick={() => go('Users')} />
        <Stat label="Revenue (all time)" value={rupees(d.payments.reduce((s, p) => s + p.amount, 0))} onClick={() => go('Plans & Fees')} />
        <Stat label="Leads Today" value={d.leads.filter((l) => l.created === day(0)).length} onClick={() => go('Leads')} />
        <Stat label="Follow-ups Pending" value={due.length} onClick={() => go('Leads')} />
        <Stat label="Class Attendance" value={att + '%'} onClick={() => go('Live Classes')} />
      </div>
      <div className="card"><h3 className="h3">Follow-ups due today or overdue</h3>
        {due.map((l) => <p key={l.id} className="border-b py-2">{l.followUp} — <b>{l.name}</b> ({l.goal}) <a className="link" target="_blank" rel="noreferrer" href={wa(l.whatsapp || l.mobile, `Namaste ${l.name}, this is Sehat Mantra.`)}>WhatsApp</a></p>)}
        {!due.length && <p>All clear.</p>}
      </div>
    </>
  );
}

function Leads() {
  const { leads, team } = useDB();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const list = leads.filter((l) => (!status || l.status === status) && `${l.name} ${l.mobile} ${l.goal} ${l.source}`.toLowerCase().includes(q.toLowerCase()));
  const set = (id, k, v) => update((d) => { d.leads.find((x) => x.id === id)[k] = v; });
  return (
    <div className="card">
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        <Field label="Search" value={q} onChange={setQ} placeholder="Name, mobile, goal" />
        <Field label="Status" options={[['', 'All'], ...STATUSES]} value={status} onChange={setStatus} />
        <button className="btn-primary self-end" onClick={() => download('sehat-mantra-leads.csv', toCSV(list, ['name', 'mobile', 'whatsapp', 'goal', 'source', 'status', 'followUp', 'note', 'assignee', 'created']))}>Export to Excel (CSV)</button>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((l) => (
          <div key={l.id} className="rounded-xl border p-3">
            <p><b>{l.name}</b> · <a className="underline" href={`tel:+91${l.mobile}`}>{l.mobile}</a> · <a className="link" target="_blank" rel="noreferrer" href={wa(l.whatsapp || l.mobile, `Namaste ${l.name}, this is Sehat Mantra.`)}>WhatsApp</a></p>
            <p className="mb-2 text-sm">{l.goal || 'No goal'} · {l.source} · {l.created}</p>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Status" options={STATUSES} value={l.status} onChange={(v) => set(l.id, 'status', v)} />
              <Field label="Assigned to" options={['', ...team]} value={l.assignee} onChange={(v) => set(l.id, 'assignee', v)} />
              <Field label="Follow-up date" type="date" value={l.followUp} onChange={(v) => set(l.id, 'followUp', v)} />
              <Field label="Note" value={l.note} onChange={(v) => set(l.id, 'note', v)} />
            </div>
          </div>
        ))}
        {!list.length && <p>No leads match.</p>}
      </div>
    </div>
  );
}

function Clients() {
  const { users, templates } = useDB();
  const text = (id, u) => fill(templates.find((t) => t.id === id).text, { name: u.name, date: u.expiry, class: 'class', link: '' });
  const set = (id, v) => update((d) => { d.users.find((x) => x.id === id).checkin = v; });
  return (
    <div className="card overflow-x-auto"><h3 className="h3">Client follow-up</h3>
      <table className="table"><thead><tr><th>Client</th><th>Next check-in</th><th>Missed classes</th><th>Plan expiry</th><th>Send</th></tr></thead>
        <tbody>{users.filter((u) => u.role !== 'Trainer').map((u) => {
          const left = u.expiry ? daysLeft(u.expiry) : null;
          return <tr key={u.id}><td>{u.name}</td>
            <td><input aria-label={`Check-in for ${u.name}`} type="date" className="input" value={u.checkin || ''} onChange={(e) => set(u.id, e.target.value)} /></td>
            <td className={u.missed ? 'font-bold text-red-700' : ''}>{u.missed || 0}</td>
            <td className={left !== null && left <= 3 ? 'font-bold text-red-700' : ''}>{u.expiry ? `${u.expiry} (${left < 0 ? 'expired' : left + ' days'})` : '—'}</td>
            <td>{u.missed > 0 && <a className="link" target="_blank" rel="noreferrer" href={wa(u.mobile, text('missed', u))}>Missed class</a>}
              {left !== null && left <= 3 && <a className="link" target="_blank" rel="noreferrer" href={wa(u.mobile, text(left > 1 ? 'pay3' : left === 1 ? 'pay1' : 'pay0', u))}>Renewal</a>}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  );
}

function Users() {
  const d = useDB();
  const [q, setQ] = useState('');
  const set = (id, k, v) => update((x) => { x.users.find((u) => u.id === id)[k] = v; });
  const pick = (list) => [['', '— none —'], ...list.map((x) => [x.id, x.name])];
  return (
    <div className="card"><Field label="Search users" value={q} onChange={setQ} />
      <div className="mt-3 grid gap-3 lg:grid-cols-2">{d.users.filter((u) => `${u.name} ${u.mobile}`.toLowerCase().includes(q.toLowerCase())).map((u) => (
        <div key={u.id} className="rounded-xl border p-3">
          <p><b>{u.name}</b> · {u.mobile}</p>
          <p className="text-sm">{u.status}{u.medical && ` · Medical: ${u.medical}`}{u.allergies && ` · Allergies: ${u.allergies}`}</p>
          <div className="my-2 flex gap-2"><button className="chip" onClick={() => set(u.id, 'status', 'Approved')}>Approve</button><button className="chip" onClick={() => set(u.id, 'status', u.status === 'Blocked' ? 'Approved' : 'Blocked')}>{u.status === 'Blocked' ? 'Unblock' : 'Block'}</button></div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Role" options={['Free User', 'Paid Subscriber', 'Trainer']} value={u.role} onChange={(v) => set(u.id, 'role', v)} />
            {u.role === 'Trainer' ? <Field label="Trainer profile" options={pick(d.trainers)} value={u.trainerId} onChange={(v) => set(u.id, 'trainerId', v)} /> : <>
              <Field label="Trainer" options={pick(d.trainers)} value={u.trainer} onChange={(v) => set(u.id, 'trainer', v)} />
              <Field label="Diet plan" options={pick(d.diets)} value={u.diet} onChange={(v) => set(u.id, 'diet', v)} />
              <Field label="Workout plan" options={pick(d.workouts)} value={u.workout} onChange={(v) => set(u.id, 'workout', v)} />
            </>}
          </div>
        </div>
      ))}</div>
    </div>
  );
}

function Content() {
  const { content } = useDB();
  const [form, setForm] = useState(content);
  const [done, setDone] = useState(false);
  const f = (k, label, type) => <Field key={k} label={label} type={type} area={type === 'area'} value={form[k]} onChange={(v) => { setForm((s) => ({ ...s, [k]: v })); setDone(false); }} />;
  return (
    <>
      <div className="card mb-5 space-y-3"><h3 className="h3">Banner, videos, about, contact and social</h3>
        {f('heroTitle', 'Hero title')}{f('heroText', 'Hero text', 'area')}{f('heroButton', 'Button text')}{f('heroImage', 'Banner image', 'image')}
        {f('heroVideo', 'Banner video link (YouTube / Bunny embed)')}{f('introVideo', 'Introduction video link')}{f('about', 'About', 'area')}
        {f('phone1', 'Phone 1')}{f('phone2', 'Phone 2')}{f('whatsapp', 'WhatsApp number with 91')}{f('email', 'Email')}{f('address', 'Address')}
        {f('instagram', 'Instagram profile link')}{f('facebook', 'Facebook page link')}{f('youtube', 'YouTube channel link')}{f('instagramPosts', 'Instagram post / reel links (one per line)', 'area')}
        <button className="btn-primary" onClick={() => { update((d) => { d.content = form; }); setDone(true); }}>{done ? 'Saved ✓' : 'Save changes'}</button>
      </div>
      <Crud table="programs" title="Programs" cols={['name', 'days', 'price']} fields={[['name', 'Name'], ['icon', 'Icon (emoji)'], ['days', 'Duration (days)', 'number'], ['price', 'Price ₹', 'number'], ['text', 'Description', 'area'], ['image', 'Image', 'image']]} />
      <Crud table="trainers" title="Trainers" cols={['name', 'role', 'phone']} fields={[['name', 'Name'], ['role', 'Role'], ['phone', 'Phone'], ['photo', 'Photo', 'image']]} />
      <Crud table="testimonials" title="Testimonials" fields={[['name', 'Name'], ['text', 'Testimonial', 'area']]} />
      <Crud table="blogs" title="Blog" cols={['title', 'date']} fields={[['title', 'Title'], ['date', 'Date', 'date'], ['text', 'Article', 'area']]} />
      <Crud table="faqs" title="FAQ" fields={[['q', 'Question'], ['a', 'Answer', 'area']]} />
    </>
  );
}

function Classes() {
  const d = useDB();
  const [msg, setMsg] = useState(null);
  const tpl = (id, c) => fill(d.templates.find((t) => t.id === id).text, { name: 'Member', class: c.title, date: c.date, time: c.time, link: (id === 'recording' ? c.recording : c.link) || '(add link)' });
  return (
    <>
      <Crud table="classes" title="Live Classes" cols={['title', 'date', 'time', 'batch', 'trainer']}
        fields={[['title', 'Title'], ['date', 'Date', 'date'], ['time', 'Time', 'time'], ['link', 'Zoom / Meet link'], ['trainer', 'Trainer', '', d.trainers.map((t) => [t.id, t.name])], ['batch', 'Batch', '', ['Morning', 'Evening', 'All']], ['recording', 'Recording link (after class)'], ['enrolled', 'Enrolled', 'number'], ['attended', 'Attended', 'number']]}
        extra={(c) => <><button className="link" onClick={() => setMsg(tpl('schedule', c))}>Reminder</button><button className="link" onClick={() => setMsg(tpl('recording', c))}>Recording msg</button></>} />
      {msg && <div className="card"><p className="mb-2">{msg}</p><a className="btn-primary" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(msg)}`}>Share on WhatsApp</a><p className="mt-2 text-sm">Automatic sending needs the WhatsApp API and a scheduled server job (not connected in this demo).</p></div>}
    </>
  );
}

function ToolSettings() {
  const { tools } = useDB();
  return <div className="card"><h3 className="h3">Health tools on homepage</h3>{TOOLS.map(([k, t]) => <label key={k} className="flex items-center gap-3 border-b py-3 text-lg"><input type="checkbox" className="h-6 w-6" checked={tools[k]} onChange={(e) => update((d) => { d.tools[k] = e.target.checked; })} />{t}</label>)}</div>;
}

function Fees() {
  const d = useDB();
  return (
    <>
      <Crud table="plans" title="Plans" cols={['name', 'price', 'duration']} fields={[['name', 'Name'], ['price', 'Price ₹', 'number'], ['duration', 'Duration', '', ['Monthly', 'Quarterly', 'Yearly']], ['features', 'Features (one per line)', 'area']]} />
      <Crud table="coupons" title="Discount Coupons" fields={[['code', 'Code'], ['percent', 'Discount %', 'number'], ['active', 'Active', '', ['Yes', 'No']]]} />
      <div className="card overflow-x-auto"><h3 className="h3">Payment history (demo)</h3>
        <table className="table"><thead><tr><th>Ref</th><th>User</th><th>Plan</th><th>Amount</th><th>Date</th><th>Method</th></tr></thead>
          <tbody>{d.payments.map((p) => <tr key={p.id}><td>{p.id}</td><td>{d.users.find((u) => u.id === p.user)?.name}</td><td>{p.plan}</td><td>{rupees(p.amount)}</td><td>{p.date}</td><td>{p.method}</td></tr>)}</tbody></table>
      </div>
    </>
  );
}

const Plans = () => (
  <>
    <Crud table="diets" title="Diet Plans" cols={['name', 'type', 'breakfast']} fields={[['name', 'Name'], ['type', 'Type', '', ['Veg', 'Non-Veg']], ['early', 'Early morning'], ['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['snack', 'Evening snack'], ['dinner', 'Dinner']]} />
    <Crud table="workouts" title="Workout Plans" cols={['name', 'video']} fields={[['name', 'Name'], ['video', 'Video link'], ['steps', 'Exercises (one per line)', 'area']]} />
  </>
);

function Automation() {
  const { templates } = useDB();
  const set = (id, k, v) => update((d) => { d.templates.find((t) => t.id === id)[k] = v; });
  return (
    <div className="space-y-3">
      <p className="card">These templates and switches are saved, but nothing is sent automatically until the WhatsApp API and scheduler are connected. WhatsApp also requires business-initiated templates to be approved by Meta. Placeholders: {'{name} {class} {date} {time} {link} {mobile} {goal}'}</p>
      {templates.map((t) => (
        <div key={t.id} className="card space-y-2">
          <label className="flex items-center gap-3 font-bold"><input type="checkbox" className="h-6 w-6" checked={t.on} onChange={(e) => set(t.id, 'on', e.target.checked)} />{t.name}</label>
          <Field label="Message" area value={t.text} onChange={(v) => set(t.id, 'text', v)} />
          <Field label="Approved template name" value={t.waName} onChange={(v) => set(t.id, 'waName', v)} />
        </div>
      ))}
    </div>
  );
}

const INTEGRATIONS = [
  ['SMS', [['smsKey', 'API Key', true], ['smsSender', 'Sender ID']]],
  ['Email', [['smtpHost', 'SMTP host'], ['smtpPort', 'Port'], ['smtpUser', 'Username'], ['smtpPass', 'Password', true]]],
  ['WhatsApp', [['waKey', 'API Key', true], ['waPhoneId', 'Phone Number ID'], ['waProvider', 'Provider (WATI / AiSensy / Interakt)']]],
  ['Zoom / Meet', [['zoomId', 'Zoom Client ID'], ['zoomSecret', 'Zoom Client Secret', true], ['meetLink', 'Default Meet link']]],
  ['Razorpay', [['rzpId', 'Key ID'], ['rzpSecret', 'Key Secret', true]]],
  ['Video', [['ytKey', 'YouTube API Key', true], ['bunnyKey', 'Bunny API Key', true], ['bunnyLib', 'Bunny Library ID']]],
  ['Instagram / Facebook', [['metaToken', 'Page Access Token', true], ['pixelId', 'Meta Pixel ID']]],
];

function Integrations() {
  const { settings } = useDB();
  const [msg, setMsg] = useState({});
  return (
    <div className="space-y-3">
      <p className="card border-l-8 border-l-orange font-semibold">Demo mode: do not paste real keys. Secret fields are not saved here. In the live site, secrets belong on the server (environment variables or an encrypted table), never in the browser.</p>
      {INTEGRATIONS.map(([name, fields]) => (
        <div key={name} className="card"><h3 className="h3">{name}</h3>
          <div className="grid gap-3 sm:grid-cols-2">{fields.map(([k, label, secret]) => secret
            ? <Field key={k} label={label} type="password" disabled placeholder="Set on server (.env)" value="" onChange={() => {}} />
            : <Field key={k} label={label} value={settings[k]} onChange={(v) => update((d) => { d.settings[k] = v; })} />)}</div>
          {['SMS', 'Email', 'WhatsApp'].includes(name) && <><button className="btn-primary mt-3" onClick={() => setMsg((m) => ({ ...m, [name]: `Simulation only: no ${name} message was sent. Connect the provider on the server first.` }))}>Send Test {name}</button>{msg[name] && <p role="status" className="mt-2">{msg[name]}</p>}</>}
        </div>
      ))}
    </div>
  );
}

function AIReports() {
  const { ai } = useDB();
  const [sample, setSample] = useState(false);
  return (
    <div className="card"><h3 className="h3">AI Agent Reports</h3>
      <p>The AI agent is not active yet. No check-ins have been collected.</p>
      <button className="chip my-3" onClick={() => setSample(!sample)}>{sample ? 'Hide' : 'Show'} sample data structure</button>
      {sample && <div className="overflow-x-auto">
        <table className="table"><thead><tr>{['User', 'Date', 'Diet', 'Workout', 'Water', 'Sleep', 'Mood'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{ai.updates.map((u) => <tr key={u.id}>{['user', 'date', 'diet', 'workout', 'water', 'sleep', 'mood'].map((k) => <td key={k}>{u[k]}</td>)}</tr>)}</tbody></table>
        {ai.chats.map((c) => <p key={c.id} className="mt-2"><b>{c.from}</b> ({c.at}): {c.text}</p>)}
      </div>}
    </div>
  );
}

const SECTIONS = { Dashboard, Leads, 'Client Follow-ups': Clients, Users, 'Body Analysis': Analysis, 'Website Content': Content, 'Live Classes': Classes, 'Diet & Workout': Plans, 'Plans & Fees': Fees, 'Health Tools': ToolSettings, Automation, Integrations, 'AI Agent Reports': AIReports };

export default function Admin() {
  const [auth, setAuth] = useState(false);
  const [f, setF] = useState({ user: '', pass: '' });
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('Dashboard');
  useTilt();
  if (!auth) return (
    <div className="grid min-h-screen place-items-center bg-deep p-4">
      <form className="card w-full max-w-sm space-y-3" onSubmit={(e) => { e.preventDefault(); f.user === 'admin' && f.pass === 'admin123' ? setAuth(true) : setErr('Wrong username or password'); }}>
        <Brand /><h1 className="h3">Admin Login</h1>
        <p className="rounded-lg bg-cream p-2 text-sm">Demo: <b>admin</b> / <b>admin123</b></p>
        <Field label="Username" value={f.user} onChange={(user) => setF((s) => ({ ...s, user }))} autoCapitalize="none" />
        <Field label="Password" type="password" value={f.pass} onChange={(pass) => setF((s) => ({ ...s, pass }))} />
        {err && <p role="alert" className="text-red-700">{err}</p>}
        <button className="btn-primary w-full">Login</button>
        <Link href="/" className="link">← Website</Link>
      </form>
    </div>
  );
  const Section = SECTIONS[tab];
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-deep p-3 text-white md:w-60 md:shrink-0">
        <Brand light />
        <nav className="mt-3 flex gap-2 overflow-x-auto md:flex-col">
          {Object.keys(SECTIONS).map((s) => <button key={s} onClick={() => setTab(s)} aria-current={tab === s} className={`whitespace-nowrap rounded-lg px-3 py-3 text-left font-semibold ${tab === s ? 'bg-sun text-ink' : 'bg-white/10'}`}>{s}</button>)}
        </nav>
        <div className="mt-3 flex gap-4 text-sm underline"><Link href="/">View website</Link><button className="underline" onClick={() => setAuth(false)}>Logout</button><button className="underline" onClick={resetDemo}>Reset demo</button></div>
      </aside>
      <main className="min-w-0 flex-1 p-3 md:p-6"><h1 className="h2">{tab}</h1><Section go={setTab} /></main>
    </div>
  );
}
