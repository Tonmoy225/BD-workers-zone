# BD Fixer

A professional, full-stack local-service marketplace for Bangladesh — inspired by WorkersHub. Connects clients with verified electricians, plumbers, AC technicians, carpenters, masons, labourers and more. Clients post **challenges** (jobs), workers browse and apply, clients accept and complete, and trust scores grow with ratings and completed work. Responsive on mobile and desktop.

Built to showcase: **HTML/CSS, JavaScript, ES6, TypeScript, React, Next.js, MongoDB, Cloudinary, and Vercel deployment.**

## Tech stack

| Layer      | Choice |
|------------|--------|
| Framework  | Next.js 16 (App Router, TypeScript, Turbopack) |
| Styling    | Tailwind CSS v4 |
| Auth       | NextAuth v5 — email/password (bcrypt) + Google / GitHub / Facebook OAuth |
| Database   | MongoDB + Mongoose |
| Images     | Cloudinary (profile & worker photos) |
| Deployment | Vercel |

## Features implemented

- **Splash screen** with your BD Fixer logo, auto-routes to login/dashboard
- **Login** — email/password + social login buttons (Google, GitHub, Facebook)
- **Signup** ("Create New ID") — validated with Zod, auto signs in after registration
- **Dashboard/home** — greeting, rotating banner carousel, "Find out worker" / "Work Timeline" actions, Emergency call / Online Help / Help quick access
- **Categories** — General (Hardware, Gas line, Water line), Electrician, Mechanical Technician (Workshop, Emergency Need), with search
- **Worker listings** per category, pulled live from MongoDB
- **Worker profile** — reviews (behavior / working skill ratings), **follow/unfollow** button, book & pay
- **Follow system** — full API (`/api/follow`) backing a "Work Timeline" page that lists everyone you follow
- **User profile** — edit name/address, upload avatar photo via Cloudinary
- **Payment** — bKash-style checkout UI (method select → account number → PIN → success). This is a **UI demo**; wire up bKash's real Tokenized Checkout API in `/api/payment` for live payments (needs a merchant account)
- Route protection via `proxy.ts`, responsive nav (bottom bar on mobile, top bar on desktop)
- **WorkersHub-style landing page** — hero, categories, "How it works" for clients & workers, trust features
- **Challenges (jobs)** — clients post a job with budget (BDT ৳), division and deadline; workers filter, browse and apply; clients accept/reject/complete
- **Worker dashboard** — create/edit a worker profile, pick skills, toggle availability, see assigned jobs and applications
- **Trust score** — computed from ratings, completed jobs, followers and verification; shown on cards and profiles
- **Bangladesh categories** — plumber, carpenter, painter, cleaner, AC/appliance repair, mason, labourer, pest control (plus the original ones)
- Bangladesh locale — 8 divisions, ৳ pricing and `+880` phone formatting
- Responsive layout with a mobile top bar and bottom navigation
- **Light / dark mode** toggle in every header, persisted in `localStorage`, with gradient dark surfaces; follows your system preference on first visit
- Accessible **Log out** button in the app header and mobile nav
- **Public dashboard preview** at `/`: anyone can see stats, categories, workers and challenges; action buttons open a login/signup modal and resume the clicked action after sign-in. Browsing pages (`/categories`, `/workers`, `/jobs`) are public; personal areas remain protected.
- **Demo image API** (`/api/fake-images`) — curated photos for banners and worker cards, with an automatic offline SVG fallback
- **Admin panel** (`/admin`) — overview stats plus worker verification, challenge moderation and user role/active management; admin access via seeded account or `ADMIN_EMAIL`

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

### 1. MongoDB
Create a free cluster at MongoDB Atlas, grab the connection string, and set `MONGODB_URI`.

### 2. NextAuth
Generate a secret:
```bash
openssl rand -base64 32
```
Set it as `NEXTAUTH_SECRET`. Set `NEXTAUTH_URL` to `http://localhost:3000` locally, and your production URL on Vercel.

### 3. Social login (optional)
Only fill in the provider credentials you want to enable — any left blank are automatically skipped, so the app still works with just email/password.
- Google: Google Cloud Console → OAuth client → redirect URI `{URL}/api/auth/callback/google`
- GitHub: github.com/settings/developers → callback URL `{URL}/api/auth/callback/github`
- Facebook: developers.facebook.com → callback URL `{URL}/api/auth/callback/facebook`

### 4. Cloudinary
Create a free account at cloudinary.com, copy your Cloud Name / API Key / API Secret from the dashboard into the env file.

### 5. Seed demo data
With the dev server running, visit:
```
http://localhost:3000/api/seed
```
This populates MongoDB with 10 sample workers and 4 sample challenges so you have something to browse immediately. It also creates two demo accounts (both password `12345678`):
- `client@bdfixer.local` — post/accept/complete challenges
- `worker@bdfixer.local` — worker profile with assigned jobs
- `admin@bdfixer.local` — admin panel access

The route is automatically disabled in production. To make another account an admin, set `ADMIN_EMAIL` in `.env.local` before that account signs up.

## Deploying to Vercel

```bash
npm i -g vercel
vercel
```
Then add all the variables from `.env.local` (except `NEXTAUTH_URL`, which Vercel handles, but set it explicitly to your production domain) in **Project Settings → Environment Variables**, and redeploy.

## Project structure

```
src/
  app/
    login/, signup/                  - auth pages
    dashboard/                       - home screen
    categories/, categories/[slug]/  - browse workers
    workers/[id]/                    - worker profile + follow + reviews
    payment/[workerId]/              - checkout flow
    profile/                         - edit account
    bookings/, notifications/, settings/
    api/                             - all backend routes
  components/                        - shared UI (nav, logo, illustrations)
  lib/                                - db, auth, cloudinary, category config
  models/                            - Mongoose schemas (User, Worker, Follow)
  proxy.ts                           - route protection (Next.js 16 middleware)
```

## Next steps you might add

- Real bKash/Nagad merchant integration for live payments
- Worker-side dashboard (for workers to manage their own profile & availability)
- Push notifications for booking status changes
- Ratings aggregate (average score) shown on category listing pages
- Admin panel for approving/verifying workers
