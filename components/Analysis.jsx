'use client';
// Digital version of the printed intake form + Body Analysis Report.
import { useState } from 'react';
import { useDB, update, uid, day, validMobile, cleanMobile } from '../lib/store';
import { bmi, healthyRange } from '../lib/health';
import { Field } from './ui';
import Crud from './Crud';

const YN = [['', '—'], 'Yes', 'No'];
const INTAKE = [
  ['name', 'नाव / Name'], ['mobile', 'मोबाईल / Mobile'], ['village', 'गांव / पत्ता / Address'], ['age', 'वय / Age', 'number'], ['height', 'उंची / Height (cm)', 'number'], ['weight', 'वजन / Weight (kg)', 'number'],
  ['gender', 'Gender', '', [['female', 'स्त्री / Female'], ['male', 'पुरुष / Male']]], ['invitedBy', 'इनवायटेड बाय / Invited by'], ['occupation', 'सध्या काय करता? / Occupation'],
  ['challenges', 'हेल्थ चॅलेंजेस / Health challenges'], ['medicine', 'मेडीसीन चालू आहे का? / On medicine?', '', YN], ['breakfast', 'नाष्टा / Breakfast'], ['lunch', 'दुपारचे जेवण / Lunch'], ['dinner', 'रात्रीचे जेवण / Dinner'],
  ['tea', 'चहा (दिवसात किती वेळा) / Tea per day'], ['exercise', 'व्यायाम / Exercise'], ['diet', 'Diet', '', ['व्हेज / Veg', 'नॉनव्हेज / Non-veg']], ['habit', 'अल्कोहोल / स्मोकिंग?', '', YN], ['reason', 'वजन कमी / वाढवण्याचे कारण / Reason'],
];

export default function Analysis() {
  const { ranges, analyses } = useDB();
  const [f, setF] = useState({ gender: 'female', diet: 'व्हेज / Veg' });
  const [msg, setMsg] = useState('');
  const set = (k) => (v) => { setF((s) => ({ ...s, [k]: v })); setMsg(''); };
  const h = +f.height, w = +f.weight;
  const ok = h >= 100 && h <= 230 && w >= 20 && w <= 250;
  const [lo, hi] = ok ? healthyRange(h) : [0, 0];
  const g = f.gender === 'male' ? 'M' : 'F';
  const value = (id) => f['r_' + id] ?? (id === 'bmi' && ok ? bmi(w, h).toFixed(1) : '');
  const save = () => {
    if (!f.name || !ok || (f.mobile && !validMobile(f.mobile))) return setMsg('Enter name, height, weight and a valid mobile (or leave mobile empty).');
    update((d) => { d.analyses.unshift({ ...f, mobile: cleanMobile(f.mobile), id: uid(), type: 'report', date: day(0), values: Object.fromEntries(ranges.map((r) => [r.id, value(r.id)])) }); });
    setMsg('Report saved ✓');
  };
  const share = () => `*Sehat Mantra – Body Analysis Report*\n${f.name || ''} | ${day(0)}\nWeight: ${f.weight} kg (healthy range ${lo.toFixed(0)}–${hi.toFixed(0)} kg)\n` + ranges.filter((r) => value(r.id)).map((r) => `${r.name}: ${value(r.id)}`).join('\n');
  return (
    <>
      <div className="card mb-5"><h3 className="h3">Member intake form</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{INTAKE.map(([k, l, type, options]) => <Field key={k} label={l} type={type} options={options} value={f[k]} onChange={set(k)} />)}</div>
      </div>
      <div className="card mb-5"><h3 className="h3">Body Analysis Report</h3>
        {ok && <div className="mb-3 grid grid-cols-2 gap-2 text-center font-bold sm:grid-cols-4">
          <p className="rounded-lg bg-cream p-2">आपले वजन<br />{w} kg</p><p className="rounded-lg bg-cream p-2">उंचीनुसार वजन<br />{lo.toFixed(0)}–{hi.toFixed(0)} kg</p>
          <p className="rounded-lg bg-cream p-2">जास्त (+)<br />{Math.max(0, w - hi).toFixed(1)} kg</p><p className="rounded-lg bg-cream p-2">कमी (−)<br />{Math.max(0, lo - w).toFixed(1)} kg</p>
        </div>}
        <div className="overflow-x-auto"><table className="table"><thead><tr><th>Measure</th><th className="bg-leaf/30">Normal</th><th className="bg-sun/40">High</th><th className="bg-red-200">Risk</th><th>Reading</th></tr></thead>
          <tbody>{ranges.map((r) => <tr key={r.id}><td><b>{r.name}</b><br />{r.local}</td><td>{r['normal' + g]}</td><td>{r['high' + g]}</td><td>{r['risk' + g]}</td>
            <td><input aria-label={`${r.name} reading`} inputMode="decimal" className="input w-24" value={value(r.id)} onChange={(e) => set('r_' + r.id)(e.target.value)} /></td></tr>)}</tbody></table></div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-primary" onClick={save}>Save report</button>
          {ok && <a className="btn-orange" target="_blank" rel="noreferrer" href={`https://wa.me/${validMobile(f.mobile) ? '91' + cleanMobile(f.mobile) : ''}?text=${encodeURIComponent(share())}`}>Send on WhatsApp</a>}
        </div>
        {msg && <p role="status" className="mt-2 font-semibold">{msg}</p>}
      </div>
      <div className="card mb-5"><h3 className="h3">Saved reports</h3>{analyses.filter((a) => a.type === 'report').map((a) => <p key={a.id} className="border-b py-2">{a.date} — <b>{a.name}</b>, {a.weight} kg, BMI {a.values.bmi} <button className="link" onClick={() => setF({ ...a, ...Object.fromEntries(Object.entries(a.values).map(([k, v]) => ['r_' + k, v])) })}>Open</button></p>)}</div>
      <Crud table="ranges" title="Reference values (from your printed form)" cols={['name', 'normalM', 'normalF', 'highM', 'highF']} fields={[['name', 'Measure'], ['local', 'मराठी'], ['normalM', 'Normal – Male'], ['normalF', 'Normal – Female'], ['highM', 'High – Male'], ['highF', 'High – Female'], ['riskM', 'Risk – Male'], ['riskF', 'Risk – Female']]} />
    </>
  );
}
