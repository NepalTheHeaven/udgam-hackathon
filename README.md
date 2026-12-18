# UDGAM National Level Hackathon

Official web platform for **UDGAM National Level Hackathon**, organized by **Birendra IT Club** (Birendra Multiple Campus, Chitwan, Nepal).

- **Instagram:** [@birendra_it_club](https://instagram.com/birendra_it_club)
- **Email:** [udgamhackathon@gmail.com](mailto:udgamhackathon@gmail.com)

---

## Highlights

- **Editorial Design System:** High-contrast dark broadsheet layout built with `Anton` display typography, `Public Sans` UI copy, OKLCH design tokens, and responsive scroll-linked choreography (`motion`).
- **Interactive Isometric Diagrams:** Three pointer-reactive isometric SVG figures (`udgamMonument`, `signalVault`, `sprintTracks`) integrated seamlessly with section themes and interactive hover/focus states.
- **Modular Single-File TBA Architecture:** Theme, 6 tracks, venue, schedule, prize pool, sponsors, timeline, registration rules, and FAQs all read dynamically from [`src/config/hackathonConfig.ts`](src/config/hackathonConfig.ts).
- **Squad Registration & Reveal Alerts:** Structured 2–4 member team registration (`POST /api/register`) and reveal notification signup (`POST /api/subscribe`) backed by Supabase PostgreSQL with Row-Level Security and atomic `SECURITY DEFINER` RPCs.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, Sonner
- **Backend & Validation:** Supabase (`@supabase/supabase-js`), PostgreSQL RPCs + RLS, Zod v4

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and supply your Supabase project credentials:

```bash
cp .env.example .env.local
```

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Your Supabase publishable key (`sb_publishable_...`)
- `SUPABASE_SERVICE_ROLE_KEY` — Optional server-side key

### 3. Apply Database Schema

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor (or via Supabase migrations). It creates:

- `public.team_registrations` (case-insensitive unique team name & leader email indexes)
- `public.team_members` (2–4 members per team, cascading delete, case-insensitive unique member emails)
- `public.event_subscribers` (idempotent reveal notification list)
- Strict RLS (no public `SELECT` / `UPDATE` / `DELETE` policies) and atomic RPCs (`register_hackathon_team`, `subscribe_event_updates`)

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Verify Typecheck, Lint & Production Build

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Updating TBA Details

All unannounced event modules default to `status: 'TBA'` and render reveal-ready UI states. To publish official details once finalized, edit [`src/config/hackathonConfig.ts`](src/config/hackathonConfig.ts) and flip `status` from `'TBA'` to `'ANNOUNCED'`:

| Config Key | Controlled UI Sections |
| :--- | :--- |
| `theme` | Theme Spotlight Vault (`ThemeBanner`) |
| `tracks` (`track-01`..`track-06`) | Problem Tracks Grid (`TracksGrid`) & Track dropdown (`RegistrationForm`) |
| `venue` | Hero ledger, Theme Vault tab, Venue particulars (`VenueNotice`) |
| `dates` | Hero ledger, Theme Vault tab, Schedule summary |
| `prizes` | Prize Pool poster & tier ledger (`Prizes`) |
| `sponsors` | Partner tiers & sponsor logos (`Sponsors`) |

---

## Project Structure

```text
├── public/                        # Static public assets (if any)
├── supabase/
│   └── schema.sql                 # Database tables, indexes, RLS & atomic RPCs
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── health/route.ts    # GET /api/health
    │   │   ├── register/route.ts  # POST /api/register
    │   │   └── subscribe/route.ts # POST /api/subscribe
    │   ├── globals.css            # OKLCH design tokens & Hairline SVG styles
    │   ├── layout.tsx             # Fonts, SEO metadata & Sonner Toaster
    │   └── page.tsx               # Main landing page assembly
    ├── components/
    │   ├── hairline/              # Interactive isometric SVG figures & stage
    │   ├── layout/                # Sticky editorial Navbar
    │   ├── motion/                # Scroll-linked reading progress bar
    │   └── sections/              # Landing sections & forms
    ├── config/
    │   └── hackathonConfig.ts     # Single source of truth for event data
    └── lib/
        ├── hairline/kernel.ts     # Isometric projection & spring engine
        ├── supabase.ts            # Supabase client helper
        └── validation.ts          # Zod v4 request validation schemas
```

---

## Deploying to Vercel

1. Import this repository into [Vercel](https://vercel.com/new).
2. Add the environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Deploy — Next.js App Router and all `/api/*` Route Handlers are auto-detected with zero extra configuration.

---

## License

Released under the [MIT License](LICENSE).
