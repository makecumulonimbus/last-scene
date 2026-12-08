import { Suspense } from "react";
import {
  Film,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
  ChevronRight,
  LayoutDashboard,
  Sparkles,
  Star,
  BarChart3,
} from "lucide-react";
import Link from "next/link";
import AuthButton from "@/components/AuthButton";
import MediaCard from "@/components/MediaCard";
import { getHomeUpNext } from "@/app/actions/mediaActions";
import { createSupabaseServerClient } from "@/utils/supabase/server";
import type { MediaType, Movie } from "@/types";

export const metadata = {
  title: "LastScene — Your Personal Media Vault",
  description:
    "Track movies, series, animation, and manga in one cinematic vault.",
};

export const revalidate = 0; // Dynamic rendering

const CATEGORIES: {
  name: string;
  path: string;
  icon: typeof Clapperboard;
  countName: MediaType;
  desc: string;
}[] = [
  {
    name: "Movie",
    path: "/collection/movie",
    icon: Clapperboard,
    countName: "movie",
    desc: "Films & cinematic experiences",
  },
  {
    name: "Series",
    path: "/collection/series",
    icon: Tv,
    countName: "series",
    desc: "Dramas & multi-episode shows",
  },
  {
    name: "Anime",
    path: "/collection/anime",
    icon: Swords,
    countName: "anime",
    desc: "Anime & animated features",
  },
  {
    name: "Manga",
    path: "/collection/manga",
    icon: BookOpen,
    countName: "manga",
    desc: "Comics, novels & graphic logs",
  },
];

function CategoryCountSkeleton() {
  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="h-7 sm:h-8 w-12 sm:w-14 rounded-lg bg-white/10 animate-pulse" />
      <div className="h-2.5 w-9 rounded bg-white/5 animate-pulse" />
    </div>
  );
}

async function CategoryCountBadge({
  userId,
  mediaType,
}: {
  userId: string;
  mediaType: MediaType;
}) {
  const supabase = await createSupabaseServerClient();
  const { count } = await supabase
    .from("media")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("media_type", mediaType);

  const total = count || 0;

  return (
    <div className="text-right leading-none">
      <span
        className={`block text-2xl sm:text-3xl font-black tabular-nums tracking-tight transition-colors ${
          total > 0
            ? "text-amber-400 group-hover:text-amber-300"
            : "text-zinc-600 group-hover:text-zinc-400"
        }`}
      >
        {total}
      </span>
      <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-zinc-500 mt-1">
        {total === 1 ? "item" : "items"}
      </span>
    </div>
  );
}

function UpNextSkeleton() {
  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 bg-amber-500/40 rounded-full" />
          <div className="h-3.5 w-20 rounded bg-white/10 animate-pulse" />
        </div>
        <div className="h-3 w-32 rounded bg-white/5 animate-pulse" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className={`rounded-2xl overflow-hidden border border-white/5 bg-[#0e0e10]/80 ${
              idx === 4 ? "hidden lg:block" : ""
            }`}
          >
            <div className="aspect-[2/3] w-full bg-white/[0.06] animate-pulse" />
            <div className="p-4 space-y-2.5">
              <div className="h-4 w-3/4 rounded bg-white/10 animate-pulse" />
              <div className="h-3 w-1/2 rounded bg-white/5 animate-pulse" />
              <div className="pt-3 border-t border-white/5 flex gap-2">
                <div className="h-5 w-16 rounded bg-white/5 animate-pulse" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

async function UpNextSection({ userId }: { userId: string }) {
  const upNextItems = (await getHomeUpNext(5, userId)) as unknown as Movie[];
  if (!upNextItems.length) return null;

  return (
    <section className="animate-slide-up">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 bg-amber-500 rounded-full" />
          <h2 className="text-xs font-extrabold tracking-[0.2em] text-zinc-400 uppercase">
            Up Next
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-zinc-500">
          In Progress &amp; Unwatched
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        {upNextItems.map((item, idx) => (
          <div key={item.id} className={idx === 4 ? "hidden lg:block" : ""}>
            <MediaCard movie={item} showTypeBadge isAuthenticated />
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      {/* Background Projector Light Effect */}
      <div className="projector-glow" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Navigation */}
        <header className="py-5 sm:py-8 flex items-center justify-between gap-2 border-b border-white/5 mb-12 sm:mb-16">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 bg-amber-500 rounded-lg sm:rounded-xl flex items-center justify-center text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]">
              <Film className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.5} />
            </div>
            <span className="text-sm sm:text-xl font-extrabold tracking-[0.14em] sm:tracking-[0.25em] text-white uppercase select-none truncate">
              Last<span className="text-amber-500">Scene</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {user && (
              <Link
                href="/dashboard"
                aria-label="Dashboard"
                className="flex items-center gap-2 p-2 sm:px-4 sm:py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 hover:border-amber-500/40 text-amber-400 text-xs font-bold transition-all active:scale-95"
              >
                <LayoutDashboard size={15} className="sm:w-[14px] sm:h-[14px]" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            )}
            <AuthButton initialEmail={user?.email ?? null} />
          </div>
        </header>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-20 animate-fade-in">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-none mb-6">
            YOUR PERSONAL{" "}
            <span className="bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(245,158,11,0.2)]">
              FILM VAULT
            </span>
          </h1>
          <p className="text-zinc-400 text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
            &ldquo;Because the end of a story is just the beginning of a memory.
            Archive the movies, series, animation, and manga that stayed with
            you until the final frame.&rdquo;
          </p>
        </div>

        {/* Categories Navigator */}
        <section className="mb-20 animate-slide-up">
          <div className="flex items-center gap-3 mb-8">
            <span className="h-6 w-1 bg-amber-500 rounded-full" />
            <h2 className="text-xs font-extrabold tracking-[0.2em] text-zinc-400 uppercase">
              Explore Collections
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  href={cat.path}
                  key={cat.name}
                  className="group relative bg-[#0e0e10]/80 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-white/5 hover:border-amber-500/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_25px_rgba(245,158,11,0.05)] cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3 sm:mb-6">
                      <div className="w-8 h-8 sm:w-12 sm:h-12 bg-white/5 rounded-lg sm:rounded-xl flex items-center justify-center text-zinc-400 group-hover:text-amber-500 group-hover:bg-amber-500/10 transition-colors border border-white/5">
                        <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
                      </div>
                      {user && (
                        <Suspense fallback={<CategoryCountSkeleton />}>
                          <CategoryCountBadge
                            userId={user.id}
                            mediaType={cat.countName}
                          />
                        </Suspense>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-xl font-bold text-white group-hover:text-amber-400 transition-colors mb-1 sm:mb-2">
                      {cat.name}
                    </h3>
                    <p className="text-zinc-500 sm:text-zinc-400 text-[11px] sm:text-sm leading-normal sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {cat.desc}
                    </p>
                  </div>
                  <div className="mt-4 sm:mt-8 flex items-center text-[10px] sm:text-xs font-bold text-amber-500 uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                    <span>Open Vault</span>
                    <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 ml-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Up Next (logged in) or Static Feature Highlights (logged out) */}
        {user ? (
          <Suspense fallback={<UpNextSkeleton />}>
            <UpNextSection userId={user.id} />
          </Suspense>
        ) : (
          <section className="animate-slide-up">
            <div className="flex items-center gap-3 mb-8">
              <span className="h-6 w-1 bg-amber-500 rounded-full" />
              <h2 className="text-xs font-extrabold tracking-[0.2em] text-zinc-400 uppercase">
                Inside The Vault
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-[#0e0e10]/60 border border-white/5 rounded-2xl p-6 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Sparkles size={18} />
                </div>
                <h3 className="text-base font-bold text-white">
                  Smart Auto-Fill
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Instant search powered by TMDB &amp; AniList to auto-fill
                  posters, genres, release years, and synopses.
                </p>
              </div>

              <div className="bg-[#0e0e10]/60 border border-white/5 rounded-2xl p-6 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                  <Star size={18} />
                </div>
                <h3 className="text-base font-bold text-white">
                  Track Every Scene
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Keep track of seasons, episodes, manga chapters, personal
                  ratings, and favorite titles in one place.
                </p>
              </div>

              <div className="bg-[#0e0e10]/60 border border-white/5 rounded-2xl p-6 flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <BarChart3 size={18} />
                </div>
                <h3 className="text-base font-bold text-white">
                  Visual Dashboard
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Explore clean charts of your collection mix, top genres,
                  rating spread, and monthly archiving activity.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Minimal Footer */}
        <footer className="mt-24 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-600">
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-[0.2em] text-zinc-400 uppercase">
              Last<span className="text-amber-500/80">Scene</span>
            </span>
            <span>•</span>
            <span>Personal Media Archive</span>
          </div>
          <span>Developed by nuttapong.y</span>
        </footer>
      </div>
    </div>
  );
}
