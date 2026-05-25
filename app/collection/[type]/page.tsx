import MovieList from "@/components/MediaList";
import AddMovieButton from "@/components/AddMovieButton";
import AuthButton from "@/components/AuthButton";
import FiltersForm from "@/components/FiltersForm";
import {
  getFilteredCollection,
  getUniqueGenres,
} from "@/app/actions/mediaActions";
import { MediaType } from "@/types";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";

export const revalidate = 0; // Dynamic rendering

interface CollectionPageProps {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ q?: string; genre?: string; page?: string }>;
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
  const page = parseInt(resolvedSearchParams.page || "1", 10);

  // Detect device from user-agent on the server to dynamically set query limit
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") || "";
  const isMobile = /mobile|android|iphone|phone/i.test(userAgent);
  const isTablet = /ipad|tablet/i.test(userAgent);
  const limit = isMobile ? (isTablet ? 8 : 4) : 12;

  const {
    data: movies,
    totalPages,
    count,
    error,
  } = await getFilteredCollection({
    type: mediaType,
    search: q,
    genre,
    page,
    limit,
  });

  const genres = await getUniqueGenres(mediaType);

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

  // Build Pagination URLs
  const getPageUrl = (targetPage: number) => {
    const paramsObj = new URLSearchParams();
    if (q) paramsObj.set("q", q);
    if (genre) paramsObj.set("genre", genre);
    paramsObj.set("page", targetPage.toString());
    return `/collection/${mediaType}?${paramsObj.toString()}`;
  };

  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      {/* Background Projector Light Effect */}
      <div className="projector-glow" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Navigation */}
        <header className="py-8 flex items-center justify-between border-b border-white/5 mb-8">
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

          <div className="flex items-center gap-3">
            <AuthButton />
          </div>
        </header>

        {/* Hero Section */}
        <div className="mb-8 flex justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
              {categoryMeta.title}
            </h1>
            <p className="text-zinc-400 text-sm mt-2">
              {categoryMeta.desc} Total archived:{" "}
              <span className="text-amber-500 font-bold">{count}</span> items.
            </p>
          </div>
          <AddMovieButton defaultType={mediaType} />
        </div>

        {/* Filters Form */}
        {/* <FiltersForm q={q} genre={genre} genres={genres} /> */}

        {/* Movie Grid */}
        <main>
          {error ? (
            <div className="text-center text-red-400 p-8 border border-red-500/20 bg-red-950/10 rounded-2xl">
              Error loading collection: {error.message}
            </div>
          ) : (
            <MovieList
              items={movies || []}
              type={mediaType}
              emptyMessage={`No ${mediaType} found matching your criteria.`}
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
        </main>
      </div>
    </div>
  );
}
