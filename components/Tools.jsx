'use client';
import { useState } from 'react';
import Link from 'next/link';
import * as H from '../lib/health';
import { useDB, update, uid, day } from '../lib/store';
import { useSession } from '../lib/session';
import { Field, LeadButton } from './ui';

export const TOOLS = [['bmi', 'BMI'], ['bmr', 'BMR'], ['tdee', 'Daily Calories'], ['ideal', 'Ideal Weight'], ['water', 'Water Intake'], ['fat', 'Body Fat %']];

export function Gauge({ value, bands, min, unit }) {
  const max = bands[bands.length - 1].to;
  const angle = (v) => Math.PI * (1 - (Math.min(max, Math.max(min, v)) - min) / (max - min));
  const pt = (v, r) => `${100 + r * Math.cos(angle(v))} ${100 - r * Math.sin(angle(v))}`;
  return (
    <svg viewBox="0 0 200 120" className="gauge3d mx-auto w-full max-w-xs" role="img" aria-label={`${value} ${unit}`}>
      {bands.map((b, i) => <path key={b.label} d={`M ${pt(i ? bands[i - 1].to : min, 80)} A 80 80 0 0 1 ${pt(b.to, 80)}`} stroke={b.color} strokeWidth="20" fill="none" />)}
      <line x1="100" y1="100" x2={pt(value, 72).split(' ')[0]} y2={pt(value, 72).split(' ')[1]} stroke="#17251d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="100" r="6" fill="#17251d" />
      <text x="100" y="118" textAnchor="middle" fontSize="14" fontWeight="700">{value} {unit}</text>
    </svg>
  );
}

const inRange = (v, a, b) => v !== '' && +v >= a && +v <= b;

export default function Tools() {
  const { tools } = useDB();
  const user = useSession();
  const enabled = TOOLS.filter(([k]) => tools[k]);
  const [pick, setTool] = useState('bmi');
  const tool = enabled.some(([k]) => k === pick) ? pick : enabled[0]?.[0];
  const [f, setF] = useState({ height: '165', weight: '70', age: '40', gender: 'female', activity: '1.375', minutes: '30', waist: '', neck: '', hip: '' });
  const [saved, setSaved] = useState('');
  const set = (k) => (v) => { setF((s) => ({ ...s, [k]: v })); setSaved(''); };
  if (!tool) return null;

  const h = +f.height, w = +f.weight, a = +f.age;
  const valid = inRange(f.height, 120, 220) && inRange(f.weight, 30, 250) && inRange(f.age, 18, 90);
  let r = null;
  if (valid) {
    if (tool === 'bmi' || tool === 'ideal') {
      const v = +H.bmi(w, h).toFixed(1);
      const [lo, hi] = H.healthyRange(h);
      r = { gauge: { value: v, bands: H.BMI_BANDS, min: 14, unit: 'BMI' }, head: H.band(H.BMI_BANDS, v),
        text: tool === 'ideal' ? `Healthy weight for your height: ${lo.toFixed(0)}–${hi.toFixed(0)} kg` : `Healthy BMI for Indian adults is 18.5 to 22.9.`,
        summary: tool === 'ideal' ? `Ideal ${lo.toFixed(0)}–${hi.toFixed(0)} kg` : `BMI ${v}` };
    } else if (tool === 'bmr' || tool === 'tdee') {
      const v = Math.round(tool === 'bmr' ? H.bmr(w, h, a, f.gender) : H.tdee(w, h, a, f.gender, +f.activity));
      r = { big: `${v} kcal / day`, text: tool === 'bmr' ? 'Energy your body uses at complete rest (estimate).' : 'Approximate energy needed to keep your current weight. A personal plan should be set with an advisor.', summary: `${tool.toUpperCase()} ${v} kcal` };
    } else if (tool === 'water') {
      if (inRange(f.minutes, 0, 240)) {
        const v = H.water(w, +f.minutes).toFixed(1);
        r = { big: `${v} litres / day`, text: `About ${Math.round(v * 4)} glasses of 250 ml. If you have kidney or heart disease, follow your doctor’s fluid limit instead.`, summary: `Water ${v} L` };
      }
    } else {
      const res = H.bodyFat({ weight: w, height: h, age: a, gender: f.gender, waist: +f.waist, neck: +f.neck, hip: +f.hip });
      const v = +res.value.toFixed(1);
      const bands = H.fatBands(f.gender);
      if (v > 2 && v < 70) r = { gauge: { value: v, bands, min: 2, unit: '%' }, head: H.band(bands, v), text: res.method, summary: `Body fat ${v}%` };
    }
  }
  const save = () => {
    update((d) => { d.analyses.unshift({ id: uid(), user: user.id, date: day(0), type: 'tool', summary: r.summary }); });
    setSaved('Saved to your profile ✓');
  };
  return (
    <div className="card">
      <div className="mb-4 flex flex-wrap gap-2">
        {enabled.map(([k, t]) => <button key={k} onClick={() => { setTool(k); setSaved(''); }} className={`chip ${tool === k ? 'chip-on' : ''}`} aria-pressed={tool === k}>{t}</button>)}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid grid-cols-2 content-start gap-3">
          <Field label="Height (cm)" type="number" value={f.height} onChange={set('height')} />
          <Field label="Weight (kg)" type="number" value={f.weight} onChange={set('weight')} />
          <Field label="Age (years)" type="number" value={f.age} onChange={set('age')} />
          <Field label="Gender" options={[['female', 'Female / स्त्री'], ['male', 'Male / पुरुष']]} value={f.gender} onChange={set('gender')} />
          {tool === 'tdee' && <div className="col-span-2"><Field label="Activity" options={H.ACTIVITY} value={f.activity} onChange={set('activity')} /></div>}
          {tool === 'water' && <div className="col-span-2"><Field label="Exercise minutes per day" type="number" value={f.minutes} onChange={set('minutes')} /></div>}
          {tool === 'fat' && <>
            <Field label="Waist cm (optional)" type="number" value={f.waist} onChange={set('waist')} />
            <Field label="Neck cm (optional)" type="number" value={f.neck} onChange={set('neck')} />
            {f.gender === 'female' && <Field label="Hip cm (optional)" type="number" value={f.hip} onChange={set('hip')} />}
          </>}
        </div>
        <div className="rounded-2xl bg-cream p-4 text-center" aria-live="polite">
          {r ? <>
            {r.gauge && <Gauge {...r.gauge} />}
            {r.head && <p className="mx-auto my-1 inline-block rounded-full border-4 px-4 py-1 text-lg font-bold" style={{ borderColor: r.head.color }}>{r.head.label}</p>}
            {r.big && <p className="py-4 font-head text-3xl font-bold text-deep">{r.big}</p>}
            <p className="my-2">{r.text}</p>
            <LeadButton source={`${tool.toUpperCase()} tool`} className="btn-orange w-full">Get Personalized Diet Plan – Join Now</LeadButton>
            {user ? <button className="mt-2 font-semibold underline" onClick={save}>{saved || 'Save result'}</button>
              : <p className="mt-2 text-sm"><Link href="/login" className="underline">Log in</Link> to save results.</p>}
          </> : <p className="py-10">Enter height 120–220 cm, weight 30–250 kg and age 18–90.</p>}
          <p className="mt-3 text-xs text-gray-600">For adults 18+. Not for pregnancy. A general estimate, not a medical diagnosis.</p>
        </div>
      </div>
    </div>
  );
}
