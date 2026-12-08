"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  SlidersHorizontal,
  Filter,
  Eye,
  Search,
  Heart,
  Loader2,
} from "lucide-react";
import SearchInput from "./SearchInput";
import YearPicker from "./YearPicker";
import { FIXED_GENRES } from "@/utils/genres";
import type { MediaType } from "@/types";

interface FiltersFormProps {
  q: string;
  genre: string;
  status: string;
  year: string;
  favorite: string;
  mediaType: MediaType;
}

export default function FiltersForm({
  q,
  genre,
  status,
  year,
  favorite,
  mediaType,
}: FiltersFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const isFav = favorite === "true";
  const filterKey = `${mediaType}|${genre}|${status}|${year}|${favorite}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  const [selectedGenre, setSelectedGenre] = useState(genre);
  const [selectedStatus, setSelectedStatus] = useState(status);
  const [selectedYear, setSelectedYear] = useState(year);
  const [favoriteOnly, setFavoriteOnly] = useState(isFav);
  const [isOpen, setIsOpen] = useState(
    Boolean(genre || status || year || isFav),
  );

  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setSelectedGenre(genre);
    setSelectedStatus(status);
    setSelectedYear(year);
    setFavoriteOnly(isFav);
  }

  const activeFiltersCount =
    (genre ? 1 : 0) + (status ? 1 : 0) + (year ? 1 : 0) + (isFav ? 1 : 0);

  const navigateWithParams = (nextParams: URLSearchParams) => {
    const query = nextParams.toString();
    const nextUrl = query ? `${pathname}?${query}` : pathname;
    startTransition(() => {
      router.push(nextUrl, { scroll: false });
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchVal = ((formData.get("q") as string) || "").trim();

    const params = new URLSearchParams();
    if (searchVal) params.set("q", searchVal);
    if (selectedGenre) params.set("genre", selectedGenre);
    if (selectedStatus) params.set("status", selectedStatus);
    if (selectedYear) params.set("year", selectedYear);
    if (favoriteOnly) params.set("favorite", "true");

    navigateWithParams(params);
  };

  const handleReset = () => {
    setSelectedGenre("");
    setSelectedStatus("");
    setSelectedYear("");
    setFavoriteOnly(false);

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    navigateWithParams(params);
  };

  const statusOptions =
    mediaType === "movie"
      ? [
          { value: "unwatched", label: "Unwatched" },
          { value: "completed", label: "Watched" },
        ]
      : mediaType === "manga"
        ? [
            { value: "unwatched", label: "Unread" },
            { value: "watching", label: "Reading" },
            { value: "completed", label: "Completed" },
          ]
        : [
            { value: "unwatched", label: "Unwatched" },
            { value: "watching", label: "Watching" },
            { value: "completed", label: "Completed" },
          ];

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0e0e10]/60 p-3 sm:p-4 rounded-2xl border border-white/5 mb-6 sm:mb-8 transition-all duration-300"
    >
      {/* Top Main Bar */}
      <div className="flex gap-2 sm:gap-3 items-center">
        <div className="flex-1 min-w-0">
          <SearchInput defaultValue={q} />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-70 text-black text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0 shadow-[0_0_12px_rgba(245,158,11,0.2)]"
        >
          {isPending ? (
            <Loader2 size={15} strokeWidth={2.5} className="animate-spin" />
          ) : (
            <Search size={15} strokeWidth={2.5} />
          )}
          <span className="hidden sm:inline">Search</span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-5 sm:py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none active:scale-95 shrink-0 ${
            isOpen || activeFiltersCount > 0
              ? "bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.05)]"
              : "bg-white/5 border-white/10 text-zinc-300 hover:border-white/20 hover:bg-white/10"
          }`}
        >
          <SlidersHorizontal size={14} className="sm:w-[15px] sm:h-[15px]" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="w-4 h-4 bg-amber-500 text-black text-[9px] font-extrabold rounded-full flex items-center justify-center shrink-0">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Expandable Filters Panel */}
      {isOpen && (
        <div className="mt-3 pt-3 sm:mt-4 sm:pt-4 border-t border-white/5 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 animate-slide-down">
          {/* Genre Filter */}
          <div className="flex flex-col gap-1 sm:gap-1.5 min-w-0">
            <label className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">
              Genre
            </label>
            <div className="relative">
              <Filter
                className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                size={13}
              />
              <select
                name="genre"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full pl-8 sm:pl-10 pr-2.5 sm:pr-4 py-2 sm:py-2.5 rounded-xl border border-white/10 bg-[#0e0e10] text-white text-xs focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all outline-none appearance-none cursor-pointer truncate"
              >
                <option value="">All Genres</option>
                {FIXED_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex flex-col gap-1 sm:gap-1.5 min-w-0">
            <label className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">
              Status
            </label>
            <div className="relative">
              <Eye
                className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
                size={13}
              />
              <select
                name="status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full pl-8 sm:pl-10 pr-2.5 sm:pr-4 py-2 sm:py-2.5 rounded-xl border border-white/10 bg-[#0e0e10] text-white text-xs focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all outline-none appearance-none cursor-pointer truncate"
              >
                <option value="">All Status</option>
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Release Year Filter */}
          <div className="flex flex-col gap-1 sm:gap-1.5 min-w-0">
            <label className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">
              Release Year
            </label>
            <YearPicker
              id="filter_year"
              name="year"
              value={selectedYear}
              onChange={setSelectedYear}
              placeholder="All Years"
              placement="bottom"
              compact
            />
          </div>

          {/* Favorite Filter */}
          <div className="flex flex-col gap-1 sm:gap-1.5 min-w-0">
            <label className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">
              Favorite
            </label>
            <button
              type="button"
              onClick={() => setFavoriteOnly((prev) => !prev)}
              className={`w-full flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                favoriteOnly
                  ? "bg-rose-500/15 border-rose-500/50 text-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.18)]"
                  : "bg-[#0e0e10] border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
              }`}
            >
              <Heart
                size={13}
                className={`shrink-0 ${favoriteOnly ? "fill-rose-500 text-rose-500" : ""}`}
              />
              <span className="truncate">
                {favoriteOnly ? "Favorites Only" : "All Items"}
              </span>
            </button>
          </div>

          {/* Action Buttons inside Expanded Panel */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 col-span-2 lg:col-span-4 mt-1 pt-2.5 sm:mt-2 sm:pt-3 border-t border-white/5">
            {(activeFiltersCount > 0 ||
              selectedGenre ||
              selectedStatus ||
              selectedYear ||
              favoriteOnly) && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isPending}
                className="px-3 py-1.5 sm:py-2 bg-transparent hover:bg-white/5 text-zinc-400 hover:text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-70 text-black text-xs font-bold rounded-lg transition-all active:scale-95 cursor-pointer shadow-[0_0_10px_rgba(245,158,11,0.2)]"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
