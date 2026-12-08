import { Suspense } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Home,
  LayoutDashboard,
  Film,
  CheckCircle2,
  Star,
  Heart,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
  Lock,
  TrendingUp,
  BarChart3,
  Tag,
  Play,
} from "lucide-react";
import AuthButton from "@/components/AuthButton";
import { getDashboardStats } from "@/app/actions/mediaActions";
import { createSupabaseServerClient } from "@/utils/supabase/server";
import type { MediaType } from "@/types";

export const revalidate = 0;

export const metadata = {
  title: "Dashboard — LastScene",
  description: "Visual overview and statistics of your personal media vault.",
};

const TYPE_META: Record<
  MediaType,
  {
    label: string;
    color: string;
    dotClass: string;
    icon: typeof Clapperboard;
  }
> = {
  movie: {
    label: "Movie",
    color: "#f59e0b", // amber-500
    dotClass: "bg-amber-500",
    icon: Clapperboard,
  },
  series: {
    label: "Series",
    color: "#38bdf8", // sky-400
    dotClass: "bg-sky-400",
    icon: Tv,
  },
  anime: {
    label: "Anime",
    color: "#a78bfa", // violet-400
    dotClass: "bg-violet-400",
    icon: Swords,
  },
  manga: {
    label: "Manga",
    color: "#34d399", // emerald-400
    dotClass: "bg-emerald-400",
    icon: BookOpen,
  },
};

function DashboardContentSkeleton() {
  return (
    <>
      {/* 4 KPI Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-5 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 rounded bg-white/10 animate-pulse" />
              <div className="w-8 h-8 rounded-lg bg-white/5 animate-pulse" />
            </div>
            <div className="h-9 w-20 rounded-lg bg-white/10 animate-pulse" />
          </div>
        ))}
      </div>

      {/* 2 Chart Cards Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 h-64 animate-pulse" />
        <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 h-64 animate-pulse" />
      </div>

      {/* 3 Chart Cards Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 h-64 animate-pulse"
          />
        ))}
      </div>
    </>
  );
}

async function DashboardContent({ userId }: { userId: string }) {
  const { data: stats } = await getDashboardStats(userId);
  if (!stats) return null;

  // Build SVG Donut segments for Category Mix
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = stats.byType
    .filter((t) => t.count > 0)
    .reduce<
      {
        type: MediaType;
        count: number;
        color: string;
        strokeLength: number;
        strokeOffset: number;
        nextFraction: number;
      }[]
    >((acc, t) => {
      const prevFraction = acc.length > 0 ? acc[acc.length - 1].nextFraction : 0;
      const fraction = stats.total > 0 ? t.count / stats.total : 0;
      acc.push({
        ...t,
        color: TYPE_META[t.type].color,
        strokeLength: fraction * circumference,
        strokeOffset: -prevFraction * circumference,
        nextFraction: prevFraction + fraction,
      });
      return acc;
    }, []);

  const maxGenreCount = Math.max(
    1,
    ...stats.topGenres.map((g) => g.count),
  );
  const maxRatingCount = Math.max(
    1,
    ...stats.ratingBuckets.map((r) => r.count),
  );
  const maxMonthlyCount = Math.max(
    1,
    ...stats.monthlyActivity.map((m) => m.count),
  );

  const completedPct =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const watchingPct =
    stats.total > 0 ? Math.round((stats.watching / stats.total) * 100) : 0;
  const unwatchedPct =
    stats.total > 0 ? Math.max(0, 100 - completedPct - watchingPct) : 0;

  return (
    <>
      {/* Row 1: 4 Big KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6">
          {/* Total */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Total Vault
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Film size={15} className="sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl sm:text-4xl font-black text-white tabular-nums">
                {stats.total}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-zinc-500">
                titles
              </span>
            </div>
          </div>

          {/* Completed */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Completed
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                <CheckCircle2 size={15} className="sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl sm:text-4xl font-black text-white tabular-nums">
                {stats.completed}
              </span>
              <span className="text-[11px] sm:text-xs font-extrabold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-1.5 sm:px-2 py-0.5 rounded-full">
                {stats.completionRate}%
              </span>
            </div>
          </div>

          {/* Avg Rating */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Avg Rating
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Star size={15} className="fill-amber-400 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-x-1.5 sm:gap-x-2 gap-y-1">
              <span className="text-2xl sm:text-4xl font-black text-amber-400 tabular-nums">
                {stats.avgRating !== null ? stats.avgRating : "—"}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-zinc-500">
                {stats.ratedCount > 0 ? `/ 10 (${stats.ratedCount})` : "no ratings"}
              </span>
            </div>
          </div>

          {/* Favorites */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Favorites
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Heart size={15} className="fill-rose-500 text-rose-500 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-2xl sm:text-4xl font-black text-white tabular-nums">
                {stats.favorites}
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-rose-400/80">
                starred
              </span>
            </div>
          </div>
        </section>

        {/* Row 2: Donut Chart (Category Mix) + Status Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          {/* Collection Mix Donut */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                Collection Mix
              </h2>
              <span className="text-[11px] text-zinc-500">Click to open</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-8">
              {/* SVG Donut */}
              <div className="relative w-40 h-40 shrink-0">
                <svg
                  viewBox="0 0 144 144"
                  className="w-full h-full -rotate-90"
                  aria-label="Collection distribution"
                >
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="16"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.type}
                      cx="72"
                      cy="72"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={`${seg.strokeLength} ${circumference}`}
                      strokeDashoffset={seg.strokeOffset}
                      strokeLinecap="butt"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-black text-white tabular-nums">
                    {stats.total}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Total
                  </span>
                </div>
              </div>

              {/* Interactive Legend */}
              <div className="flex-1 w-full grid grid-cols-2 gap-3">
                {stats.byType.map(({ type, count }) => {
                  const meta = TYPE_META[type];
                  const pct =
                    stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <Link
                      key={type}
                      href={`/collection/${type}`}
                      className="group bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-white/15 rounded-xl p-3.5 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex items-center gap-2 text-xs font-bold text-zinc-300 group-hover:text-white">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`}
                          />
                          {meta.label}
                        </span>
                        <span className="text-[11px] font-bold text-zinc-500">
                          {pct}%
                        </span>
                      </div>
                      <span className="text-2xl font-black text-white tabular-nums">
                        {count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Watch Status Breakdown */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                Watch Status
              </h2>
              <span className="text-xs font-bold text-sky-400">
                {stats.completionRate}% Done
              </span>
            </div>

            {/* Stacked Progress Bar */}
            <div>
              <div className="w-full h-4 rounded-full bg-white/5 overflow-hidden flex gap-0.5 mb-6">
                {completedPct > 0 && (
                  <div
                    className="h-full bg-sky-400 transition-all"
                    style={{ width: `${completedPct}%` }}
                    title={`Completed: ${stats.completed}`}
                  />
                )}
                {watchingPct > 0 && (
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${watchingPct}%` }}
                    title={`Watching / Reading: ${stats.watching}`}
                  />
                )}
                {unwatchedPct > 0 && (
                  <div
                    className="h-full bg-zinc-600 transition-all"
                    style={{ width: `${unwatchedPct}%` }}
                    title={`Unwatched / Unread: ${stats.unwatched}`}
                  />
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-sky-500/5 border border-sky-500/20 rounded-xl p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-sky-400 mb-1">
                    Watched
                  </span>
                  <span className="text-2xl font-black text-white tabular-nums">
                    {stats.completed}
                  </span>
                  <span className="block text-[11px] font-semibold text-zinc-500 mt-0.5">
                    {completedPct}%
                  </span>
                </div>

                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 mb-1">
                    In Progress
                  </span>
                  <span className="text-2xl font-black text-white tabular-nums">
                    {stats.watching}
                  </span>
                  <span className="block text-[11px] font-semibold text-zinc-500 mt-0.5">
                    {watchingPct}%
                  </span>
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-xl p-4 text-center">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                    Unwatched
                  </span>
                  <span className="text-2xl font-black text-white tabular-nums">
                    {stats.unwatched}
                  </span>
                  <span className="block text-[11px] font-semibold text-zinc-500 mt-0.5">
                    {unwatchedPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Row 3: 3 Visual Charts (Top Genres, Rating Spread, 6-Month Activity) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
          {/* Top Genres Horizontal Bar */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <Tag size={14} className="text-amber-500" />
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                Top Genres
              </h2>
            </div>

            {stats.topGenres.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-xs text-zinc-600">
                No genre data yet
              </div>
            ) : (
              <div className="space-y-3.5">
                {stats.topGenres.map((item) => {
                  const widthPct = Math.max(
                    8,
                    Math.round((item.count / maxGenreCount) * 100),
                  );
                  return (
                    <div key={item.genre}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-zinc-200 truncate">
                          {item.genre}
                        </span>
                        <span className="font-bold text-amber-400 tabular-nums">
                          {item.count}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Rating Distribution Vertical Bars */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 size={14} className="text-amber-500" />
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                Rating Spread
              </h2>
            </div>

            <div className="grid grid-cols-5 gap-3 items-end h-44 pt-4">
              {stats.ratingBuckets.map((bucket) => {
                const heightPct =
                  bucket.count > 0
                    ? Math.max(14, Math.round((bucket.count / maxRatingCount) * 100))
                    : 4;
                return (
                  <div
                    key={bucket.label}
                    className="flex flex-col items-center h-full justify-end gap-2"
                  >
                    <span className="text-xs font-bold text-zinc-300 tabular-nums">
                      {bucket.count > 0 ? bucket.count : ""}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all ${
                          bucket.count > 0
                            ? "bg-gradient-to-t from-amber-600/80 to-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.2)]"
                            : "bg-white/5"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500">
                      ★ {bucket.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6-Month Activity Vertical Bars */}
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-5">
              <TrendingUp size={14} className="text-emerald-400" />
              <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                Added (6 Months)
              </h2>
            </div>

            <div className="grid grid-cols-6 gap-2.5 items-end h-44 pt-4">
              {stats.monthlyActivity.map((m) => {
                const heightPct =
                  m.count > 0
                    ? Math.max(14, Math.round((m.count / maxMonthlyCount) * 100))
                    : 4;
                return (
                  <div
                    key={m.label}
                    className="flex flex-col items-center h-full justify-end gap-2"
                  >
                    <span className="text-xs font-bold text-zinc-300 tabular-nums">
                      {m.count > 0 ? m.count : ""}
                    </span>
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all ${
                          m.count > 0
                            ? "bg-gradient-to-t from-emerald-600/80 to-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.18)]"
                            : "bg-white/5"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">
                      {m.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Row 4: Visual Poster Strips (In Progress + Favorites) */}
        {(stats.inProgressItems.length > 0 ||
          stats.favoriteItems.length > 0) && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {stats.inProgressItems.length > 0 && (
              <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Play size={14} className="text-emerald-400 fill-emerald-400" />
                  <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                    In Progress
                  </h2>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-3">
                  {stats.inProgressItems.map((item) => {
                    const pct =
                      item.last_watched_episode &&
                      item.total_episodes &&
                      item.total_episodes > 0
                        ? Math.min(
                            100,
                            Math.round(
                              (item.last_watched_episode / item.total_episodes) *
                                100,
                            ),
                          )
                        : null;
                    const badge =
                      item.media_type === "manga"
                        ? item.last_read_chapter
                          ? `Ch. ${item.last_read_chapter}`
                          : "Reading"
                        : item.last_watched_episode && item.total_episodes
                          ? `${item.last_watched_episode}/${item.total_episodes}`
                          : item.last_watched_episode
                            ? `Ep. ${item.last_watched_episode}`
                            : "Watching";

                    return (
                      <Link
                        key={item.id}
                        href={`/collection/${item.media_type}`}
                        className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-950 border border-white/10 hover:border-emerald-400/50 transition-all"
                      >
                        {item.poster_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.poster_url}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs p-2 text-center">
                            {item.title}
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-2">
                          <span className="block text-[10px] font-extrabold text-emerald-400">
                            {badge}
                          </span>
                          <span className="block text-[11px] font-bold text-white truncate">
                            {item.title}
                          </span>
                          {pct !== null && (
                            <div className="w-full h-1 bg-white/15 rounded-full mt-1 overflow-hidden">
                              <div
                                className="h-full bg-emerald-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {stats.favoriteItems.length > 0 && (
              <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Heart size={14} className="text-rose-500 fill-rose-500" />
                  <h2 className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-400">
                    Favorites
                  </h2>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-3">
                  {stats.favoriteItems.map((item) => (
                    <Link
                      key={item.id}
                      href={`/collection/${item.media_type}`}
                      className="group relative aspect-[2/3] rounded-xl overflow-hidden bg-zinc-950 border border-white/10 hover:border-rose-400/50 transition-all"
                    >
                      {item.poster_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.poster_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs p-2 text-center">
                          {item.title}
                        </div>
                      )}
                      {item.user_rating && (
                        <span className="absolute top-2 right-2 text-[10px] font-extrabold text-amber-400 bg-black/75 backdrop-blur-md px-1.5 py-0.5 rounded border border-amber-500/30">
                          ★ {item.user_rating}
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent p-2">
                        <span className="block text-[11px] font-bold text-white truncate">
                          {item.title}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
    </>
  );
}

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
        <div className="projector-glow" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <header className="py-8 flex items-center justify-between border-b border-white/5 mb-16">
            <Link
              href="/"
              className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
            >
              <ChevronLeft
                size={16}
                className="group-hover:-translate-x-0.5 transition-transform"
              />
              <Home size={16} />
              <span className="text-sm font-semibold">Home</span>
            </Link>
            <AuthButton initialEmail={null} />
          </header>

          <main className="flex items-center justify-center py-12">
            <div className="w-full max-w-md bg-[#0e0e10]/80 border border-white/10 rounded-3xl p-8 sm:p-10 text-center shadow-[0_0_50px_rgba(0,0,0,0.7)] animate-fade-in">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.15)]">
                <Lock size={28} />
              </div>
              <h1 className="text-2xl font-black text-white tracking-tight uppercase">
                Dashboard Locked
              </h1>
              <p className="text-zinc-400 text-sm mt-2.5">
                Sign in to view your private vault analytics.
              </p>
              <div className="mt-7 flex flex-col items-center gap-4">
                <AuthButton initialEmail={null} />
                <Link
                  href="/"
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  ← Back to Home
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      <div className="projector-glow" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <header className="py-6 sm:py-8 border-b border-white/5 mb-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-6">
              <Link
                href="/"
                className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group shrink-0"
              >
                <ChevronLeft
                  size={16}
                  className="group-hover:-translate-x-0.5 transition-transform"
                />
                <Home size={16} />
                <span className="text-sm font-semibold">Home</span>
              </Link>

              <span className="hidden md:block h-4 w-px bg-white/10" />

              <nav
                aria-label="Collections"
                className="hidden md:flex items-center gap-1 bg-[#0e0e10]/80 border border-white/5 p-1 rounded-xl"
              >
                {(Object.keys(TYPE_META) as MediaType[]).map((type) => {
                  const meta = TYPE_META[type];
                  const CatIcon = meta.icon;
                  return (
                    <Link
                      key={type}
                      href={`/collection/${type}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                    >
                      <CatIcon size={14} />
                      <span>{meta.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <AuthButton initialEmail={user.email ?? null} />
          </div>
        </header>

        {/* Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
            <LayoutDashboard size={20} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
              Vault Dashboard
            </h1>
          </div>
        </div>

        {/* Dynamic Stats & Charts */}
        <Suspense fallback={<DashboardContentSkeleton />}>
          <DashboardContent userId={user.id} />
        </Suspense>
      </div>
    </div>
  );
}
