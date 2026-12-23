'use client';
import { useEffect } from 'react';

// Tilts any [data-tilt] element towards the mouse or finger. One listener for the whole page.
export default function useTilt() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let current = null;
    const reset = () => { current?.style.removeProperty('--rx'); current?.style.removeProperty('--ry'); current?.classList.remove('tilting'); current = null; };
    const move = (e) => {
      const el = e.target.closest?.('[data-tilt]');
      if (el !== current) reset();
      if (!el) return;
      current = el;
      const r = el.getBoundingClientRect(), max = +el.dataset.tilt || 8;
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${x * max}deg`);
      el.style.setProperty('--rx', `${-y * max}deg`);
      el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
      el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      el.classList.add('tilting');
    };
    const events = ['pointerup', 'pointercancel'];
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerdown', move);
    document.documentElement.addEventListener('pointerleave', reset);
    events.forEach((n) => document.addEventListener(n, reset));
    return () => {
      reset();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      events.forEach((n) => document.removeEventListener(n, reset));
    };
  }, []);
}
