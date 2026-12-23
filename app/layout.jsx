import './globals.css';
import Boot from '../components/Boot';

export const metadata = {
  title: 'Sehat Mantra – Fitness, Nutrition & Wellness Coaching',
  description: 'सेहत मंत्र: diet plans, live yoga and fitness classes, free BMI and calorie calculators.',
  icons: { icon: '/brand/icon-192.png', apple: '/brand/icon-192.png' },
};
export const viewport = { themeColor: '#0B5D3B', width: 'device-width', initialScale: 1 };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;600;700&family=Noto+Serif:wght@700&family=Noto+Serif+Devanagari:wght@700&display=swap" />
      </head>
      <body>{children}<Boot /></body>
    </html>
  );
}
