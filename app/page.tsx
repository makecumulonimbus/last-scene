import {
  Film,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
  ChevronRight,
  LayoutDashboard,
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

export default async function Home() {
  // Check auth to conditionally show Dashboard shortcut & category counts
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const categoryCounts: Record<MediaType, number> | null = user
    ? { movie: 0, series: 0, anime: 0, manga: 0 }
    : null;

  let upNextItems: Movie[] = [];

  if (user && categoryCounts) {
    const [{ data: rows }, upNext] = await Promise.all([
      supabase.from("media").select("media_type").eq("user_id", user.id),
      getHomeUpNext(5),
    ]);

    for (const row of rows || []) {
      const t = row.media_type as MediaType;
      if (t in categoryCounts) {
        categoryCounts[t]++;
      }
    }

    upNextItems = upNext as unknown as Movie[];
  }

  const categories: {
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

  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      {/* Background Projector Light Effect */}
      <div className="projector-glow" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Navigation */}
        <header className="py-8 flex items-center justify-between border-b border-white/5 mb-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]">
              <Film size={20} strokeWidth={2.5} />
            </div>
            <span className="text-xl font-extrabold tracking-[0.25em] text-white uppercase select-none">
              Last<span className="text-amber-500">Scene</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {user && (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3 py-2 sm:px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 hover:border-amber-500/40 text-amber-400 text-xs font-bold transition-all active:scale-95"
              >
                <LayoutDashboard size={14} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            )}
            <AuthButton />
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
            "Because the end of a story is just the beginning of a memory.
            Archive the movies, series, animation, and manga that stayed with
            you until the final frame."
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
            {categories.map((cat) => {
              const Icon = cat.icon;
              const count = categoryCounts ? categoryCounts[cat.countName] : null;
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
                      {count !== null && (
                        <div className="text-right leading-none">
                          <span
                            className={`block text-2xl sm:text-3xl font-black tabular-nums tracking-tight transition-colors ${
                              count > 0
                                ? "text-amber-400 group-hover:text-amber-300"
                                : "text-zinc-600 group-hover:text-zinc-400"
                            }`}
                          >
                            {count}
                          </span>
                          <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-zinc-500 mt-1">
                            {count === 1 ? "item" : "items"}
                          </span>
                        </div>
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

        {/* Up Next: In-Progress & Unwatched across all categories (logged-in only) */}
        {user && upNextItems.length > 0 && (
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
                <div
                  key={item.id}
                  className={idx === 4 ? "hidden lg:block" : ""}
                >
                  <MediaCard movie={item} showTypeBadge />
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
}
