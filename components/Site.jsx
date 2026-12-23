'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { asset } from '../lib/asset';
import { useDB, rupees } from '../lib/store';
import { Brand, LeadButton, Share, Video } from './ui';
import Tools from './Tools';
import Hero3D from './Hero3D';
import useTilt from './useTilt';

const T = {
  en: { programs: 'Programs', tools: 'Health Tools', pricing: 'Pricing', blog: 'Blog', login: 'Login', trainers: 'Our Health Advisors', stories: 'Member Stories', faq: 'Questions', contact: 'Contact', about: 'About Us', intro: 'Watch our introduction' },
  hi: { programs: 'प्रोग्राम', tools: 'हेल्थ टूल्स', pricing: 'फीस', blog: 'लेख', login: 'लॉगिन', trainers: 'हमारे स्वास्थ्य सलाहकार', stories: 'सदस्यों के अनुभव', faq: 'सवाल-जवाब', contact: 'संपर्क', about: 'हमारे बारे में', intro: 'हमारा परिचय देखें' },
  mr: { programs: 'कार्यक्रम', tools: 'हेल्थ टूल्स', pricing: 'शुल्क', blog: 'लेख', login: 'लॉगिन', trainers: 'आमचे आरोग्य सल्लागार', stories: 'सदस्यांचे अनुभव', faq: 'प्रश्नोत्तरे', contact: 'संपर्क', about: 'आमच्याबद्दल', intro: 'आमची ओळख पहा' },
};

export function Shell({ children }) {
  const { content } = useDB();
  const [lang, setLang] = useState('en');
  const t = T[lang];
  useTilt();
  return (
    <div>
      <header className="sticky top-0 z-30 border-b bg-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-2">
          <Brand />
          <div className="flex items-center gap-2">
            <select aria-label="Language" className="rounded-lg border p-2" value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="en">EN</option><option value="hi">हिं</option><option value="mr">मरा</option>
            </select>
            <Link href="/login" className="btn-primary">{t.login}</Link>
          </div>
          <nav className="flex w-full gap-5 overflow-x-auto pb-1 font-semibold text-deep md:justify-center">
            <Link href="/">Home</Link><Link href="/programs">{t.programs}</Link><Link href="/tools">{t.tools}</Link><Link href="/pricing">{t.pricing}</Link><Link href="/blog">{t.blog}</Link>
          </nav>
        </div>
      </header>
      <main>{typeof children === 'function' ? children(t) : children}</main>
      <footer className="mt-12 bg-deep pb-24 pt-10 text-white">
        <div className="wrap grid gap-6 md:grid-cols-3">
          <div><img src={asset('logo-full.jpg')} alt="Sehat Mantra" loading="lazy" className="w-52 rounded-xl" /></div>
          <div><h3 className="font-head text-lg font-bold">{t.contact}</h3>
            {[content.phone1, content.phone2].filter(Boolean).map((p) => <a key={p} className="block py-1 text-lg underline" href={`tel:+91${p}`}>📞 {p}</a>)}
            {content.email && <a className="block underline" href={`mailto:${content.email}`}>{content.email}</a>}
            <p>{content.address}</p>
          </div>
          <div className="space-y-1">
            {['instagram', 'facebook', 'youtube'].map((k) => /^https:\/\//.test(content[k]) && <a key={k} className="block capitalize underline" href={content[k]} target="_blank" rel="noreferrer">{k}</a>)}
            <Link href="/admin" className="block underline">Admin login</Link>
            <p className="pt-2 text-sm">BE ACTIVE • EAT RIGHT • STAY BALANCED • LIVE BETTER</p>
          </div>
        </div>
      </footer>
      <a href={`https://wa.me/${content.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Namaste Sehat Mantra, I want to know more.')}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
        className="fixed bottom-4 right-4 z-40 rounded-full bg-[#128C4A] px-5 py-4 font-bold text-white shadow-lg">💬 WhatsApp</a>
    </div>
  );
}

const Section = ({ id, title, children }) => (
  <section id={id} className="wrap rise scroll-mt-32 py-8"><h2 className="h2">{title}</h2>{children}</section>
);

export function Programs() {
  const { programs } = useDB();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {programs.map((p) => (
        <article key={p.id} data-tilt="10" className="card card3d flex flex-col gap-2">
          {p.image ? <img src={p.image} alt="" loading="lazy" className="h-36 w-full rounded-xl object-cover" /> : <div className="icon3d grid h-36 place-items-center rounded-xl text-7xl" aria-hidden="true"><span>{p.icon}</span></div>}
          <h3 className="font-head text-xl font-bold text-deep">{p.name}</h3>
          <p>{p.text}</p>
          <p className="mt-auto font-semibold">{p.days} days • {rupees(p.price)}</p>
          <LeadButton source={`Program: ${p.name}`} goal={p.name} />
          <Share title={p.name} />
        </article>
      ))}
    </div>
  );
}

export function Pricing() {
  const { plans } = useDB();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {plans.map((p) => (
        <article key={p.id} data-tilt="10" className="card card3d flex flex-col gap-3 border-t-8 border-t-orange">
          <h3 className="font-head text-xl font-bold text-deep">{p.name}</h3>
          <p><span className="text-3xl font-bold">{rupees(p.price)}</span> / {p.duration}</p>
          <ul className="mb-2 space-y-1">{p.features.split('\n').filter(Boolean).map((x) => <li key={x}>✅ {x}</li>)}</ul>
          <LeadButton source={`Plan: ${p.name}`} className="btn-primary mt-auto">Join Now</LeadButton>
        </article>
      ))}
    </div>
  );
}

export function Blog() {
  const { blogs } = useDB();
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {blogs.map((b) => <details key={b.id} className="card"><summary className="cursor-pointer font-head text-lg font-bold text-deep">{b.title}</summary><p className="mt-2 text-sm text-gray-600">{b.date}</p><p className="whitespace-pre-line">{b.text}</p></details>)}
    </div>
  );
}

function Social({ content }) {
  const posts = String(content.instagramPosts || '').split(/\s+/).map((u) => u.match(/^https:\/\/www\.instagram\.com\/(p|reel)\/([\w-]+)/)).filter(Boolean);
  const fb = /^https:\/\/(www\.)?facebook\.com\//.test(content.facebook) ? content.facebook : '';
  if (!posts.length && !fb) return <p className="card">Instagram Reels and your Facebook Page will show here once you add their links in Admin → Website Content.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {posts.map((m) => <iframe key={m[2]} title="Instagram post" loading="lazy" className="h-[480px] w-full rounded-xl border" src={`https://www.instagram.com/${m[1]}/${m[2]}/embed`} />)}
      {fb && <iframe title="Facebook page" loading="lazy" className="h-[480px] w-full rounded-xl border" src={`https://www.facebook.com/plugins/page.php?tabs=timeline&width=340&height=480&href=${encodeURIComponent(fb)}`} />}
    </div>
  );
}

export function Home() {
  const d = useDB();
  const c = d.content;
  return (
    <Shell>{(t) => <>
      <section className="hero3d text-white" style={c.heroImage ? { backgroundImage: `linear-gradient(#0B5D3Bcc,#0B5D3Bcc),url(${c.heroImage})`, backgroundSize: 'cover' } : undefined}>
        <div className="blob b1" aria-hidden="true" /><div className="blob b2" aria-hidden="true" />
        <div className="wrap relative grid items-center gap-6 py-10 md:grid-cols-2">
          <div>
            <p className="font-semibold text-sun">FITNESS | NUTRITION | WELLNESS | HEALTHY LIVING</p>
            <h1 className="my-3 font-head text-4xl font-bold md:text-5xl">{c.heroTitle}</h1>
            <p className="mb-5 text-lg">{c.heroText}</p>
            <div className="flex flex-wrap gap-3">
              <LeadButton source="Free Trial" className="btn-orange">{c.heroButton}</LeadButton>
              <Link href="/tools" className="btn-white">Check your BMI – Free</Link>
            </div>
          </div>
          {c.heroVideo ? <Video link={c.heroVideo} label="Banner video" /> : <Hero3D />}
        </div>
      </section>
      <Section title={t.intro}><div className="mx-auto max-w-3xl"><Video link={c.introVideo} label="Introduction video" /></div></Section>
      <Section title={t.tools}><Tools /></Section>
      <Section title={t.about}><p className="max-w-3xl text-lg">{c.about}</p></Section>
      <Section title={t.programs}><Programs /></Section>
      <Section title={t.trainers}>
        <div className="grid gap-4 sm:grid-cols-2">{d.trainers.map((x) => (
          <div key={x.id} data-tilt="8" className="card card3d flex items-center gap-4">
            {x.photo ? <img src={x.photo} alt="" className="h-20 w-20 rounded-full object-cover" /> : <div className="grid h-20 w-20 place-items-center rounded-full bg-leaf/20 text-3xl">🧑‍⚕️</div>}
            <div><h3 className="text-xl font-bold text-deep">{x.name}</h3><p>{x.role}</p>{x.phone && <a className="underline" href={`tel:+91${x.phone}`}>{x.phone}</a>}</div>
          </div>))}</div>
      </Section>
      <Section title={t.stories}>
        <div className="grid gap-4 md:grid-cols-2">{d.testimonials.map((x) => <blockquote key={x.id} data-tilt="6" className="card card3d"><p className="text-lg">{x.text}</p><footer className="my-2 font-bold">— {x.name}</footer><Share title="Sehat Mantra member story" /></blockquote>)}</div>
      </Section>
      <Section id="pricing" title={t.pricing}><Pricing /></Section>
      <Section title={t.blog}><Blog /></Section>
      <Section title={t.faq}>{d.faqs.map((x) => <details key={x.id} className="card mb-2"><summary className="cursor-pointer text-lg font-semibold">{x.q}</summary><p className="mt-2">{x.a}</p></details>)}</Section>
      <Section title="Instagram & Facebook"><Social content={c} /></Section>
      <Section title={t.contact}>
        <div className="card flex flex-wrap items-center gap-3">
          <p className="mr-auto text-lg">Speak to us about your goal.</p>
          <a className="btn-primary" href={`tel:+91${c.phone1}`}>Call {c.phone1}</a>
          <LeadButton source="Contact form" className="btn-orange">Request a call back</LeadButton>
        </div>
      </Section>
    </>}</Shell>
  );
}

export const ProgramsPage = () => <Shell>{(t) => <Section title={t.programs}><Programs /></Section>}</Shell>;
export const PricingPage = () => <Shell>{(t) => <Section title={t.pricing}><Pricing /></Section>}</Shell>;
export const BlogPage = () => <Shell>{(t) => <Section title={t.blog}><Blog /></Section>}</Shell>;
export const ToolsPage = () => <Shell>{(t) => <Section title={t.tools}><Tools /></Section>}</Shell>;

// Meta Pixel: loads only when a numeric ID is saved in Admin.
export function Pixel() {
  const { settings } = useDB();
  const id = settings.pixelId;
  useEffect(() => {
    if (!/^\d{5,20}$/.test(id || '') || window.fbq) return;
    const q = (window.fbq = function () { q.callMethod ? q.callMethod.apply(q, arguments) : q.queue.push(arguments); });
    q.queue = []; q.loaded = true; q.version = '2.0';
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    q('init', id); q('track', 'PageView');
  }, [id]);
  return null;
}
