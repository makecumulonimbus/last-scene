"use client";

import { useState } from "react";
import { SlidersHorizontal, Filter } from "lucide-react";
import SearchInput from "./SearchInput";

interface FiltersFormProps {
  q: string;
  genre: string;
  genres: string[];
}

export default function FiltersForm({ q, genre, genres }: FiltersFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeFiltersCount = genre ? 1 : 0;

  return (
    <form
      method="GET"
      action=""
      className="bg-[#0e0e10]/60 p-4 rounded-2xl border border-white/5 mb-8 transition-all duration-300"
    >
      {/* Top Main Bar */}
      <div className="flex gap-3 items-center">
        <div className="flex-1">
          <SearchInput defaultValue={q} />
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-4 py-2.5 sm:px-5 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none active:scale-95 ${
            isOpen || activeFiltersCount > 0
              ? "bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.05)]"
              : "bg-white/5 border-white/10 text-zinc-300 hover:border-white/20 hover:bg-white/10"
          }`}
        >
          <SlidersHorizontal size={15} />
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
        <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slide-down">
          {/* Genre Filter */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">
              Genre
            </label>
            <div className="relative">
              <Filter
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                size={14}
              />
              <select
                name="genre"
                defaultValue={genre}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-white/10 bg-[#0e0e10] text-white text-xs focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="">All Genres</option>
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons inside Expanded Panel */}
          <div className="flex items-end justify-end gap-3 sm:col-span-2 mt-2 pt-3 border-t border-white/5">
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  // Direct navigation back to clear filters, keeping search if exists
                  window.location.href =
                    window.location.pathname +
                    (q ? `?q=${encodeURIComponent(q)}` : "");
                }}
                className="px-3 py-2 bg-transparent hover:bg-white/5 text-zinc-400 hover:text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}

            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded-lg transition-all active:scale-95 cursor-pointer shadow-[0_0_10px_rgba(245,158,11,0.2)]"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
