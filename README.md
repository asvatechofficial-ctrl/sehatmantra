# Sehat Mantra – सेहत मंत्र

Website + member app + admin panel (Next.js + Tailwind).

## Status: working DEMO, not yet production
| Works now | Not connected yet |
|---|---|
| Homepage, 6 health tools, lead form → CRM | Real database (data stays in one browser) |
| Mock OTP login (123456) | Real SMS / WhatsApp / Email OTP |
| Member + trainer dashboard | Real login security |
| Admin panel with all sections | Automatic reminders and follow-up alerts |
| Body Analysis Report | Razorpay, GST invoices, Zoom API, Instagram API, social login |
| PWA manifest (installable) | AI agent (tables only) |

**Do not collect real customer or health data with this build.** A lead submitted by a visitor is saved only in the visitor's own browser, so you will not receive it.

## Run it on your computer
1. Install Node.js 20.9 or newer from nodejs.org.
2. Unzip the project and open a terminal in the folder.
3. `npm install`
4. `npm run dev`
5. Open http://localhost:3000

Demo logins: member 9000000001, free user 9000000002, trainer 9000000003 (OTP 123456). Admin: `/admin`, admin / admin123.

## Put it online (demo)
Push to GitHub → vercel.com → New Project → import → Deploy.

## Going live, in this order
1. **Database:** create a Supabase project (Mumbai region), run `supabase/schema.sql` in the SQL editor.
2. **Env:** copy `.env.example` to `.env.local` and fill the values; add the same in Vercel.
3. **Data layer:** replace `lib/store.js` with Supabase queries; add server routes for leads, settings and admin actions.
4. **Login:** replace the mock in `components/Login.jsx` and `lib/session.js` with Supabase Auth; remove the hard-coded admin password; protect `/admin` and `/app` on the server.
5. **SMS:** register on DLT (required in India) before sending OTP/SMS.
6. **WhatsApp:** verify the business with Meta, pick a provider, get templates approved.
7. **Payments:** Razorpay KYC; create orders and verify signatures and webhooks on the server. Never trust a price from the browser.
8. **Reminders:** a scheduled job every 5 minutes (1 hour / 10 min class reminders, expiry 3/1/0 days, 24h lead alert).
9. **Legal:** publish Privacy Policy, Terms and Refund Policy; record consent for health data and messages (DPDP Act).

## Folders
```
app/          routes: / programs pricing blog tools login app admin, PWA manifest
components/   Site, Tools, Login, Dashboard, Admin, Analysis, Crud, ui
lib/          seed (demo data), store, session, health (formulas), asset
public/       brand images, service worker
supabase/     schema.sql
tests/        calculator tests (npm test)
preview/      builds a single-file clickable preview
```
