"use client";

import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, X } from "lucide-react";

type YearPickerProps = {
  value: string;
  onChange: (value: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  placement?: "top" | "bottom";
  compact?: boolean;
};

const PAGE_SIZE = 12;

export default function YearPicker({
  value,
  onChange,
  name = "release_year",
  id = "release_year",
  placeholder = "Select year",
  placement = "top",
  compact = false,
}: YearPickerProps) {
  const maxYear = new Date().getFullYear() + 3;
  const minYear = 1900;

  const getInitialEndYear = (val: string) => {
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed >= minYear && parsed <= maxYear) {
      // Align page so selected year is visible
      const offsetFromMax = Math.floor((maxYear - parsed) / PAGE_SIZE);
      return maxYear - offsetFromMax * PAGE_SIZE;
    }
    return maxYear;
  };

  const [isOpen, setIsOpen] = useState(false);
  const [pageEndYear, setPageEndYear] = useState(() =>
    getInitialEndYear(value),
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (!isOpen) {
      setPageEndYear(getInitialEndYear(value));
    }
    setIsOpen((prev) => !prev);
  };

  const pageStartYear = Math.max(minYear, pageEndYear - PAGE_SIZE + 1);
  const years: number[] = [];
  for (let y = pageEndYear; y >= pageStartYear; y--) {
    years.push(y);
  }

  const canGoNewer = pageEndYear < maxYear;
  const canGoOlder = pageStartYear > minYear;

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={value} />

      <button
        type="button"
        id={id}
        onClick={handleToggle}
        className={`w-full flex items-center justify-between gap-1 rounded-xl border border-white/10 hover:border-white/20 transition-all outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 cursor-pointer ${
          compact
            ? "px-2.5 sm:px-3.5 py-2 sm:py-2.5 bg-[#0e0e10] text-xs"
            : "px-3 py-2.5 sm:px-4 sm:py-3 bg-[#141417] text-xs sm:text-sm"
        }`}
      >
        <span
          className={`flex items-center gap-1.5 sm:gap-2 min-w-0 ${
            value ? "text-white font-medium" : "text-white/30"
          }`}
        >
          {compact && <Calendar size={13} className="text-zinc-500 shrink-0" />}
          <span className="truncate">{value || placeholder}</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="p-0.5 text-zinc-500 hover:text-white rounded transition-colors"
              aria-label="Clear year"
            >
              <X size={13} />
            </span>
          )}
          <ChevronDown
            size={14}
            className={`text-zinc-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-amber-400" : ""
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 min-w-[230px] sm:right-0 z-40 bg-[#121215]/98 border border-white/10 rounded-2xl p-3 shadow-[0_16px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl animate-fade-in ${
            placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2"
          }`}
        >
          {/* Header with range navigation */}
          <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/5">
            <button
              type="button"
              disabled={!canGoOlder}
              onClick={() =>
                setPageEndYear((prev) =>
                  Math.max(minYear + PAGE_SIZE - 1, prev - PAGE_SIZE),
                )
              }
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="Older years"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-200 tracking-wide">
              <Calendar size={13} className="text-amber-500" />
              {pageStartYear} – {pageEndYear}
            </span>

            <button
              type="button"
              disabled={!canGoNewer}
              onClick={() =>
                setPageEndYear((prev) => Math.min(maxYear, prev + PAGE_SIZE))
              }
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
              aria-label="Newer years"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* 3x4 Year Grid */}
          <div className="grid grid-cols-3 gap-1.5">
            {years.map((year) => {
              const selected = String(year) === value;
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    onChange(String(year));
                    setIsOpen(false);
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                    selected
                      ? "bg-amber-500 text-black font-extrabold shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                      : "bg-white/[0.03] text-zinc-300 hover:bg-amber-500/15 hover:text-amber-300 border border-white/5"
                  }`}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
