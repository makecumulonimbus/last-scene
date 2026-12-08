"use client";

import { useState, useRef, useEffect } from "react";
import { Star, ChevronDown, X } from "lucide-react";

type RatingPickerProps = {
  value: string | number;
  onChange: (value: string) => void;
  name?: string;
  id?: string;
};

const RATING_OPTIONS = [
  "10",
  "9.5",
  "9",
  "8.5",
  "8",
  "7.5",
  "7",
  "6.5",
  "6",
  "5.5",
  "5",
  "4.5",
  "4",
  "3.5",
  "3",
  "2.5",
  "2",
  "1.5",
  "1",
  "0.5",
];

export default function RatingPicker({
  value,
  onChange,
  name = "user_rating",
  id = "user_rating",
}: RatingPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const stringValue =
    value !== "" && value !== null && value !== undefined ? String(value) : "";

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

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name={name} value={stringValue} />

      <button
        type="button"
        id={id}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-1 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border border-white/10 bg-[#141417] hover:border-white/20 text-xs sm:text-sm transition-all outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 cursor-pointer"
      >
        {stringValue ? (
          <span className="flex items-center gap-1.5 text-amber-400 font-bold min-w-0 truncate">
            <Star size={14} className="fill-amber-400 text-amber-400 shrink-0" />
            <span className="truncate">{stringValue} / 10</span>
          </span>
        ) : (
          <span className="text-white/30 truncate">Select rating</span>
        )}
        <div className="flex items-center gap-1 shrink-0">
          {stringValue && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="p-0.5 text-zinc-500 hover:text-white rounded transition-colors"
              aria-label="Clear rating"
            >
              <X size={13} />
            </span>
          )}
          <ChevronDown
            size={14}
            className={`text-zinc-400 transition-transform duration-200 sm:w-[15px] sm:h-[15px] ${
              isOpen ? "rotate-180 text-amber-400" : ""
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 min-w-[230px] sm:left-0 bottom-full mb-2 z-40 bg-[#121215]/98 border border-white/10 rounded-2xl p-3 shadow-[0_16px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl animate-fade-in">
          <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/5">
            <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-200">
              <Star size={13} className="text-amber-500 fill-amber-500" />
              Rate 0.5 – 10
            </span>
            {stringValue && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
                className="text-[10px] font-semibold text-zinc-500 hover:text-amber-400 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {RATING_OPTIONS.map((rating) => {
              const selected =
                stringValue !== "" && Number(stringValue) === Number(rating);
              return (
                <button
                  key={rating}
                  type="button"
                  onClick={() => {
                    onChange(rating);
                    setIsOpen(false);
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                    selected
                      ? "bg-amber-500 text-black font-extrabold shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                      : "bg-white/[0.03] text-zinc-300 hover:bg-amber-500/15 hover:text-amber-300 border border-white/5"
                  }`}
                >
                  ★ {rating}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
