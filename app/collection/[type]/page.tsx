import { Suspense, cache } from "react";
import MovieList from "@/components/MediaList";
import AddMovieButton from "@/components/AddMovieButton";
import AuthButton from "@/components/AuthButton";
import FiltersForm from "@/components/FiltersForm";
import { getFilteredCollection } from "@/app/actions/mediaActions";
import { createSupabaseServerClient } from "@/utils/supabase/server";
import { MediaType } from "@/types";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
  Lock,
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";

export const revalidate = 0; // Dynamic rendering

const fetchCollectionCached = cache(
  (
    type: MediaType,
    search: string,
    genre: string,
    status: string,
    year: string,
    favorite: string,
    page: number,
    limit: number,
    userId: string,
  ) =>
    getFilteredCollection({
      type,
      search,
      genre,
      status,
      year,
      favorite,
      page,
      limit,
      userId,
    }),
);

interface CollectionQueryProps {
  mediaType: MediaType;
  q: string;
  genre: string;
  status: string;
  year: string;
  favorite: string;
  page: number;
  limit: number;
  userId: string;
}

function CollectionGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl overflow-hidden border border-white/5 bg-[#0e0e10]/80"
        >
          <div className="aspect-[2/3] w-full bg-white/[0.06] animate-pulse" />
          <div className="p-4 space-y-2.5">
            <div className="h-4 w-4/5 rounded bg-white/10 animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-white/5 animate-pulse" />
            <div className="pt-3 border-t border-white/5 flex gap-2">
              <div className="h-5 w-10 rounded bg-white/5 animate-pulse" />
              <div className="h-5 w-16 rounded bg-white/5 animate-pulse" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

async function CollectionCount({
  mediaType,
  q,
  genre,
  status,
  year,
  favorite,
  page,
  limit,
  userId,
}: CollectionQueryProps) {
  const { count } = await fetchCollectionCached(
    mediaType,
    q,
    genre,
    status,
    year,
    favorite,
    page,
    limit,
    userId,
  );
  return <span className="text-amber-500 font-bold">{count}</span>;
}

async function CollectionResults({
  mediaType,
  q,
  genre,
  status,
  year,
  favorite,
  page,
  limit,
  userId,
}: CollectionQueryProps) {
  const {
    data: movies,
    totalPages,
    error,
  } = await fetchCollectionCached(
    mediaType,
    q,
    genre,
    status,
    year,
    favorite,
    page,
    limit,
    userId,
  );

  const getPageUrl = (targetPage: number) => {
    const paramsObj = new URLSearchParams();
    if (q) paramsObj.set("q", q);
    if (genre) paramsObj.set("genre", genre);
    if (status) paramsObj.set("status", status);
    if (year) paramsObj.set("year", year);
    if (favorite) paramsObj.set("favorite", favorite);
    paramsObj.set("page", targetPage.toString());
    return `/collection/${mediaType}?${paramsObj.toString()}`;
  };

  return (
    <>
      {error ? (
        <div className="text-center text-red-400 p-8 border border-red-500/20 bg-red-950/10 rounded-2xl">
          Error loading collection: {error.message}
        </div>
      ) : (
        <MovieList
          items={movies || []}
          type={mediaType}
          emptyMessage={`No ${mediaType} found matching your criteria.`}
          isAuthenticated
        />
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-16 flex items-center justify-between border-t border-white/5 pt-6">
          <span className="text-xs text-zinc-500">
            Page <span className="text-zinc-300 font-bold">{page}</span> of{" "}
            <span className="text-zinc-300 font-bold">{totalPages}</span>
          </span>

          <div className="flex gap-2">
            <Link
              href={page > 1 ? getPageUrl(page - 1) : "#"}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
                page > 1
                  ? "border-white/10 bg-white/5 hover:bg-white/10 text-white"
                  : "border-white/5 text-zinc-600 cursor-not-allowed pointer-events-none"
              }`}
              aria-disabled={page <= 1}
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </Link>

            <Link
              href={page < totalPages ? getPageUrl(page + 1) : "#"}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
                page < totalPages
                  ? "border-white/10 bg-white/5 hover:bg-white/10 text-white"
                  : "border-white/5 text-zinc-600 cursor-not-allowed pointer-events-none"
              }`}
              aria-disabled={page >= totalPages}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

interface CollectionPageProps {
  params: Promise<{ type: string }>;
  searchParams: Promise<{
    q?: string;
    genre?: string;
    status?: string;
    year?: string;
    favorite?: string;
    page?: string;
  }>;
}

export default async function CollectionPage({
  params,
  searchParams,
}: CollectionPageProps) {
  const { type } = await params;

  // Validate type
  const validTypes: MediaType[] = ["movie", "series", "anime", "manga"];
  if (!validTypes.includes(type as MediaType)) {
    notFound();
  }

  const mediaType = type as MediaType;
  const resolvedSearchParams = await searchParams;
  const q = resolvedSearchParams.q || "";
  const genre = resolvedSearchParams.genre || "";
  const status = resolvedSearchParams.status || "";
  const year = resolvedSearchParams.year || "";
  const favorite = resolvedSearchParams.favorite || "";
  const page = parseInt(resolvedSearchParams.page || "1", 10);

  // Check authentication before querying any private vault data
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Styling helpers
  const categoryMeta = {
    movie: {
      title: "Movie",
      icon: Clapperboard,
      desc: "Your archived cinematic films.",
    },
    series: {
      title: "Series",
      icon: Tv,
      desc: "Archived television series & dramas.",
    },
    anime: {
      title: "Anime",
      icon: Swords,
      desc: "Anime & animated collections.",
    },
    manga: {
      title: "Manga",
      icon: BookOpen,
      desc: "Your comic, manga, & light novel archives.",
    },
  }[mediaType];

  const Icon = categoryMeta.icon;

  const navCategories: {
    type: MediaType;
    label: string;
    icon: typeof Clapperboard;
  }[] = [
    { type: "movie", label: "Movie", icon: Clapperboard },
    { type: "series", label: "Series", icon: Tv },
    { type: "anime", label: "Anime", icon: Swords },
    { type: "manga", label: "Manga", icon: BookOpen },
  ];

  // Vault Locked view for unauthenticated visitors
  if (!user) {
    return (
      <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
        <div className="projector-glow" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <header className="py-8 flex items-center justify-between border-b border-white/5 mb-16">
            <div className="flex items-center gap-6">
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
              <span className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-2">
                <Icon size={18} className="text-amber-500" />
                <span className="text-sm font-extrabold tracking-widest text-white uppercase select-none">
                  {categoryMeta.title}
                </span>
              </div>
            </div>

            <AuthButton />
          </header>

          <main className="flex items-center justify-center py-12">
            <div className="w-full max-w-md bg-[#0e0e10]/80 border border-white/10 rounded-3xl p-8 sm:p-10 text-center shadow-[0_0_50px_rgba(0,0,0,0.7)] animate-fade-in">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.15)]">
                <Lock size={28} />
              </div>

              <h1 className="text-2xl font-black text-white tracking-tight uppercase">
                Vault Locked
              </h1>
              <p className="text-zinc-400 text-sm mt-2.5 leading-relaxed">
                Sign in to access your private{" "}
                <span className="text-amber-400 font-semibold">
                  {categoryMeta.title}
                </span>{" "}
                collection.
              </p>

              <div className="mt-7 flex flex-col items-center gap-4">
                <AuthButton />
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

  // Detect device from user-agent on the server to dynamically set query limit
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";
  const isMobile = /mobile|android|iphone|phone/i.test(userAgent);
  const isTablet = /ipad|tablet/i.test(userAgent);
  const limit = isMobile ? (isTablet ? 8 : 4) : 15;

  const queryProps: CollectionQueryProps = {
    mediaType,
    q,
    genre,
    status,
    year,
    favorite,
    page,
    limit,
    userId: user.id,
  };
  const suspenseKey = JSON.stringify({
    mediaType,
    q,
    genre,
    status,
    year,
    favorite,
    page,
  });

  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      {/* Background Projector Light Effect */}
      <div className="projector-glow" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Navigation */}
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

              {/* Desktop Category Switcher */}
              <nav
                aria-label="Collections"
                className="hidden md:flex items-center gap-1 bg-[#0e0e10]/80 border border-white/5 p-1 rounded-xl"
              >
                {navCategories.map((cat) => {
                  const CatIcon = cat.icon;
                  const isActive = cat.type === mediaType;
                  return (
                    <Link
                      key={cat.type}
                      href={`/collection/${cat.type}`}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        isActive
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.12)]"
                          : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
                      }`}
                    >
                      <CatIcon size={14} />
                      <span>{cat.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 hover:border-amber-500/40 text-amber-400 text-xs font-bold transition-all active:scale-95"
              >
                <LayoutDashboard size={14} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <AuthButton initialEmail={user.email ?? null} />
            </div>
          </div>

          {/* Mobile Category Switcher */}
          <nav
            aria-label="Collections"
            className="flex md:hidden items-center gap-1.5 mt-4 overflow-x-auto pb-1"
          >
            {navCategories.map((cat) => {
              const CatIcon = cat.icon;
              const isActive = cat.type === mediaType;
              return (
                <Link
                  key={cat.type}
                  href={`/collection/${cat.type}`}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
                    isActive
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "bg-[#0e0e10]/80 text-zinc-400 hover:text-white border border-white/5"
                  }`}
                >
                  <CatIcon size={13} />
                  <span>{cat.label}</span>
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Hero Section */}
        <div className="mb-8 flex justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
              {categoryMeta.title}
            </h1>
            <p className="text-zinc-400 text-sm mt-2">
              {categoryMeta.desc} Total archived:{" "}
              <Suspense
                key={`count-${suspenseKey}`}
                fallback={
                  <span className="inline-block h-4 w-7 rounded bg-white/10 animate-pulse align-middle" />
                }
              >
                <CollectionCount {...queryProps} />
              </Suspense>{" "}
              items.
            </p>
          </div>
          <AddMovieButton defaultType={mediaType} isAuthenticated />
        </div>

        {/* Filters Form */}
        <FiltersForm
          q={q}
          genre={genre}
          status={status}
          year={year}
          favorite={favorite}
          mediaType={mediaType}
        />

        {/* Movie Grid */}
        <main>
          <Suspense
            key={suspenseKey}
            fallback={<CollectionGridSkeleton count={Math.min(limit, 10)} />}
          >
            <CollectionResults {...queryProps} />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
