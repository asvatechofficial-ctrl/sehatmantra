'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { asset } from '../lib/asset';
import { useDB, update, uid, addLead, validMobile, cleanMobile } from '../lib/store';
import { setSession } from '../lib/session';
import { Field } from './ui';

export default function Login() {
  const { users } = useDB();
  const router = useRouter();
  const [channel, setChannel] = useState('WhatsApp');
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const email = channel === 'Email';
  const key = email ? id.trim().toLowerCase() : cleanMobile(id);
  const found = users.find((u) => (email ? u.email?.toLowerCase() : u.mobile) === key);

  const send = (e) => {
    e.preventDefault();
    if (email ? !/^\S+@\S+\.\S+$/.test(key) : !validMobile(id)) return setErr(email ? 'Enter a valid email.' : 'Enter a valid 10-digit mobile number.');
    if (found?.status === 'Blocked') return setErr('This account is blocked. Please contact us.');
    setErr(''); setSent(true);
  };
  const verify = (e) => {
    e.preventDefault();
    if (otp !== '123456') return setErr('Wrong OTP. Demo OTP is 123456.');
    let userId = found?.id;
    if (!userId) {
      if (!name.trim()) return setErr('Enter your name to create an account.');
      userId = uid();
      update((d) => { d.users.push({ id: userId, name: name.trim(), mobile: email ? '' : key, email: email ? key : '', role: 'Free User', status: 'Pending', missed: 0 }); d.notifications.push({ id: uid(), user: userId, text: 'Welcome to Sehat Mantra! 🌿', date: new Date().toISOString().slice(0, 10) }); });
      addLead({ name: name.trim(), mobile: email ? '' : key, whatsapp: email ? '' : key, goal: '', source: 'Signup' });
    }
    setSession(userId);
    router.push('/app');
  };
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="card w-full max-w-md space-y-4">
        <img src={asset('logo-full.jpg')} alt="Sehat Mantra" className="mx-auto w-56" />
        <h1 className="h3 text-center">Login / Signup</h1>
        {!sent ? (
          <form onSubmit={send} className="space-y-3">
            <div className="flex gap-2">{['WhatsApp', 'SMS', 'Email'].map((c) => <button type="button" key={c} aria-pressed={channel === c} className={`chip flex-1 ${channel === c ? 'chip-on' : ''}`} onClick={() => { setChannel(c); setId(''); setErr(''); }}>{c}</button>)}</div>
            <Field label={email ? 'Email' : 'Mobile number'} type={email ? 'email' : 'tel'} value={id} onChange={setId} />
            <button className="btn-primary w-full">Send OTP</button>
          </form>
        ) : (
          <form onSubmit={verify} className="space-y-3">
            <p className="rounded-lg bg-cream p-3">Demo mode: no {channel} message is sent. Use OTP <b>123456</b>.</p>
            {!found && <Field label="Your name" value={name} onChange={setName} />}
            <Field label="6-digit OTP" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={setOtp} />
            <button className="btn-primary w-full">Verify & Continue</button>
            <button type="button" className="link" onClick={() => { setSent(false); setOtp(''); setErr(''); }}>Change number</button>
          </form>
        )}
        {err && <p role="alert" className="font-semibold text-red-700">{err}</p>}
        <p className="text-sm">Try: <b>9000000001</b> member · <b>9000000002</b> free · <b>9000000003</b> trainer</p>
        <Link href="/" className="link">← Website</Link>
      </div>
    </div>
  );
}
