'use client';
import { asset } from '../lib/asset';

const CHIPS = [['🥗', 'Eat Right', 'c1'], ['🧘', 'Stay Balanced', 'c2'], ['🏃', 'Be Active', 'c3'], ['💧', 'Live Better', 'c4']];

export default function Hero3D() {
  return (
    <div className="stage tilt-zone" data-tilt="14">
      <div className="scene">
        <div className="ring r1" aria-hidden="true"><i /></div>
        <div className="ring r2" aria-hidden="true"><i /></div>
        <div className="orb"><img src={asset('emblem.png')} alt="Sehat Mantra" /></div>
        {CHIPS.map(([icon, text, c]) => <div key={c} className={`float ${c}`}><span><b aria-hidden="true">{icon}</b> {text}</span></div>)}
      </div>
      <div className="shadow3d" aria-hidden="true" />
    </div>
  );
}
