# 🎬 LastScene — Personal Media Vault

> *"Because the end of a story is just the beginning of a memory. Archive the movies, series, animation, and manga that stayed with you until the final frame."*

**LastScene** is a cinematic, dark-themed personal media tracker built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Supabase**. Track everything you watch and read — movies, TV series, anime, and manga — in one private vault with smart auto-fill, visual analytics, and fast client-side navigation.

---

## ✨ Features

- **4-Category Media Vault** — Organize **Movies**, **Series**, **Anime**, and **Manga** with dedicated collections, responsive pagination, and status-coded cards (`Watched` / `Completed`, `Watching` / `Reading`, `Unwatched` / `Unread`).
- **Smart Auto-Fill Search** — Instant title lookup powered by **TMDB** (movies & series) and **AniList** (anime & manga) via `/api/media-search` to auto-populate posters, genres, release years, and synopses.
- **Detailed Progress & Rating Tracking** — Log personal ratings (out of 10), favorites, watched seasons/episodes (with episode progress bars), and last read manga chapters.
- **Fast Search & Multi-Facet Filters** — Soft client-side filtering by title, genre, watch status, release year, and favorites without full-page reloads.
- **Up Next Feed** — Balanced round-robin home feed prioritizing in-progress and recently added unwatched titles across all categories.
- **Visual Vault Dashboard** — Interactive analytics at `/dashboard` featuring KPI summaries, SVG collection mix donut chart, watch status breakdown, top genres, rating distribution, and 6-month archiving activity.
- **Private Authenticated Vault** — Supabase Auth sign-in with "Remember me" session control, password visibility toggle, and locked views for unauthenticated visitors.
- **Performance Optimized** — Granular React `<Suspense>` streaming skeletons, Next.js client router caching (`staleTimes`), deduplicated server auth checks, lazy-loaded poster images, and a daily Vercel Cron keep-alive (`/api/health`).

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | [Next.js 16](https://nextjs.org) (App Router, Turbopack, Server Actions) |
| **UI & Styling** | [React 19](https://react.dev), [Tailwind CSS v4](https://tailwindcss.com), [Lucide Icons](https://lucide.dev) |
| **Language** | TypeScript 5 |
| **Database & Auth** | [Supabase](https://supabase.com) (`@supabase/ssr`, `@supabase/supabase-js`) |
| **External Metadata** | TMDB API (Movies & Series), AniList GraphQL API (Anime & Manga) |
| **Deployment** | [Vercel](https://vercel.com) (with Cron Jobs) |

---

## 📁 Project Structure

```text
last-scene/
├── app/
│   ├── actions/
│   │   ├── mediaActions.ts      # Server Actions for CRUD, filtering, Up Next, Dashboard stats
│   │   └── watchlistHelper.ts   # Watchlist status, rating & progress helpers
│   ├── api/
│   │   ├── health/route.ts      # Keep-alive endpoint for Vercel Cron
│   │   └── media-search/route.ts# TMDB & AniList metadata search proxy
│   ├── collection/[type]/
│   │   └── page.tsx             # Dynamic collection pages (movie, series, anime, manga)
│   ├── dashboard/
│   │   └── page.tsx             # Visual vault statistics & charts
│   ├── layout.tsx               # Root layout & Geist fonts
│   └── page.tsx                 # Home page (category explorer & Up Next)
├── components/
│   ├── AddMovieButton.tsx       # Modal trigger for adding new media
│   ├── AuthButton.tsx           # Sign-in modal, session management & user menu
│   ├── FiltersForm.tsx          # Client-side search & expandable filter controls
│   ├── GenrePicker.tsx          # Multi-genre selector
│   ├── MediaCard.tsx            # Poster card with status accent, detail modal & actions
│   ├── MediaList.tsx            # Responsive media grid & empty state
│   ├── MovieForm.tsx            # Add/Edit form with TMDB/AniList auto-fill
│   ├── RatingPicker.tsx         # Interactive rating selector
│   ├── SearchInput.tsx          # Search input with instant clear
│   └── YearPicker.tsx           # Release year picker
├── types/                       # Shared TypeScript definitions
├── utils/
│   ├── genres.ts                # Curated genre list
│   └── supabase/                # Supabase browser & server clients
├── next.config.ts               # Next.js config (client router staleTimes)
└── vercel.json                  # Daily cron job for /api/health
```

---

## ⚙️ Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
TMDB_API_KEY=your_tmdb_api_key
```

> **Note:** `TMDB_API_KEY` is used server-side by `/api/media-search` for Movie & Series auto-fill. Anime & Manga auto-fill uses the public AniList GraphQL API and requires no key.

---

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/makecumulonimbus/last-scene.git
   cd last-scene
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**
   ```bash
   npm run build
   npm start
   ```

---

## ☁️ Deployment

This project is configured for **Vercel**:
- Connect the GitHub repository to Vercel and add the environment variables above in Project Settings.
- `vercel.json` schedules a daily cron job (`0 9 * * *`) to ping `/api/health` and keep the Supabase project active.

---

<p align="center">
  Developed by <strong>nuttapong.y</strong>
</p>
