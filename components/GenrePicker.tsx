"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, X, Check } from "lucide-react";
import { FIXED_GENRES, type FixedGenre } from "@/utils/genres";

type GenrePickerProps = {
  value: FixedGenre[];
  onChange: (value: FixedGenre[]) => void;
  name?: string;
  id?: string;
};

export default function GenrePicker({
  value,
  onChange,
  name = "genres",
  id = "genres",
}: GenrePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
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

  const toggleGenre = (genre: FixedGenre) => {
    if (value.includes(genre)) {
      onChange(value.filter((g) => g !== genre));
    } else {
      onChange([...value, genre]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={value.join(", ")} />

      {/* Trigger Box with Selected Tags */}
      <div
        id={id}
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className={`w-full min-h-[46px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border bg-[#141417] hover:border-white/20 text-sm transition-all outline-none cursor-pointer ${
          isOpen
            ? "border-amber-500/50 ring-2 ring-amber-500/20"
            : "border-white/10"
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
          {value.length === 0 ? (
            <span className="text-white/30 px-0.5">Select genres</span>
          ) : (
            value.map((genre) => (
              <span
                key={genre}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30"
              >
                <span>{genre}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleGenre(genre);
                  }}
                  className="text-amber-300/70 hover:text-white transition-colors cursor-pointer"
                  aria-label={`Remove ${genre}`}
                >
                  <X size={11} />
                </button>
              </span>
            ))
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {value.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              className="p-0.5 text-zinc-500 hover:text-white rounded transition-colors cursor-pointer"
              aria-label="Clear all genres"
            >
              <X size={14} />
            </button>
          )}
          <ChevronDown
            size={15}
            className={`text-zinc-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-amber-400" : ""
            }`}
          />
        </div>
      </div>

      {/* Multi-select Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 z-40 bg-[#121215]/98 border border-white/10 rounded-2xl p-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl max-h-56 overflow-y-auto animate-fade-in">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {FIXED_GENRES.map((genre) => {
              const selected = value.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-all cursor-pointer active:scale-95 ${
                    selected
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold"
                      : "bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] border border-white/5"
                  }`}
                >
                  <span className="truncate">{genre}</span>
                  {selected && (
                    <Check size={13} className="text-amber-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
