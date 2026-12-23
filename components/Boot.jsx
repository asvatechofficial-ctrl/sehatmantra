'use client';
import { useEffect } from 'react';
import { Pixel } from './Site';

export default function Boot() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return <Pixel />;
}
