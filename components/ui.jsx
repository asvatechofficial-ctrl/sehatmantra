'use client';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { asset } from '../lib/asset';
import { useDB, addLead, validMobile, cleanMobile, readImage } from '../lib/store';

export function Brand({ light }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <img src={asset('emblem.png')} alt="Sehat Mantra logo" className="h-12 w-12 rounded-full bg-white" />
      <span className="leading-tight">
        <span className={`block font-head text-xl font-bold ${light ? 'text-white' : 'text-deep'}`}>SEHAT <span className="text-leaf">MANTRA</span></span>
        <span className="block text-sm font-semibold text-orange">सेहत मंत्र</span>
      </span>
    </Link>
  );
}

export function Field({ label, value, onChange, type = 'text', options, area, ...rest }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-deep">{label}</span>
      {options ? (
        <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest}>
          {options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o || '—']; return <option key={v} value={v}>{t}</option>; })}
        </select>
      ) : area ? (
        <textarea className="input min-h-24" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
      ) : type === 'image' ? (
        <span className="flex items-center gap-3">
          {value && <img src={value} alt="" className="h-14 w-14 rounded-lg object-cover" />}
          <input type="file" accept="image/*" className="input" onChange={(e) => readImage(e.target.files[0], onChange)} />
          {value && <button type="button" className="underline" onClick={() => onChange('')}>Remove</button>}
        </span>
      ) : (
        <input className="input" type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
      )}
    </label>
  );
}

export function Modal({ title, onClose, children }) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-ink">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-head text-xl font-bold text-deep">{title}</h3>
          <button className="h-11 w-11 text-2xl" onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

// Every "Join Now / Free Trial" button opens this and the entry lands in the CRM.
export function LeadButton({ children = 'Join Now', source, goal = '', className = 'btn-primary' }) {
  const { programs } = useDB();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', mobile: '', whatsapp: '', goal });
  const [msg, setMsg] = useState('');
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }));
  const goals = ['', ...programs.map((p) => p.name)];
  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim() || !validMobile(f.mobile) || (f.whatsapp && !validMobile(f.whatsapp))) return setMsg('Please enter your name and a valid 10-digit mobile number.');
    addLead({ ...f, mobile: cleanMobile(f.mobile), whatsapp: cleanMobile(f.whatsapp || f.mobile), source: source || 'Website' });
    setMsg('done');
  };
  return (
    <>
      <button type="button" className={className} onClick={() => { setOpen(true); setMsg(''); setF((s) => ({ ...s, goal })); }}>{children}</button>
      {open && (
        <Modal title="Talk to a health advisor" onClose={() => setOpen(false)}>
          {msg === 'done' ? (
            <p className="rounded-xl bg-leaf/10 p-4 text-lg">धन्यवाद! Your request is saved. (Demo: see it in Admin → Leads.)</p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <Field label="Name / नाम" value={f.name} onChange={set('name')} autoComplete="name" />
              <Field label="Mobile" type="tel" inputMode="numeric" value={f.mobile} onChange={set('mobile')} />
              <Field label="WhatsApp (if different)" type="tel" inputMode="numeric" value={f.whatsapp} onChange={set('whatsapp')} />
              <Field label="Goal" options={goals} value={f.goal} onChange={set('goal')} />
              <p className="text-sm text-gray-600">By submitting you agree that we may call or WhatsApp you about your request.</p>
              {msg && <p role="alert" className="font-semibold text-red-700">{msg}</p>}
              <button className="btn-primary w-full">Submit</button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}

export function Share({ title }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === 'undefined' ? '' : window.location.origin;
  const text = encodeURIComponent(`${title} – Sehat Mantra ${url}`);
  const instagram = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(`${title} – ${url}`); setCopied(true); }
    } catch {}
  };
  return (
    <div className="flex flex-wrap gap-x-4 text-sm font-semibold text-deep underline">
      <a target="_blank" rel="noreferrer" href={`https://wa.me/?text=${text}`}>WhatsApp</a>
      <a target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}>Facebook</a>
      <button type="button" className="underline" onClick={instagram}>{copied ? 'Copied – paste in Instagram' : 'Instagram'}</button>
    </div>
  );
}

export function embedUrl(link) {
  if (!link) return '';
  const yt = link.match(/(?:youtu\.be\/|v=|shorts\/|live\/|embed\/)([\w-]{11})/);
  if (yt && /youtu/.test(link)) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  return /^https:\/\/(iframe\.mediadelivery\.net|player\.mediadelivery\.net)\//.test(link) ? link : '';
}
export function Video({ link, label = 'Video' }) {
  const src = embedUrl(link);
  return src ? (
    <iframe className="aspect-video w-full rounded-2xl" src={src} title={label} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
  ) : (
    <div className="grid aspect-video w-full place-items-center rounded-2xl bg-deep p-4 text-center text-white">
      <div><div className="text-5xl">▶</div><p>{label}: add a YouTube or Bunny link in Admin</p></div>
    </div>
  );
}
