"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  queryParams: Record<string, string | undefined>;
}

function getPageItems(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const items: (number | "ellipsis")[] = [1];

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) {
    items.push("ellipsis");
  }

  for (let p = start; p <= end; p++) {
    items.push(p);
  }

  if (end < total - 1) {
    items.push("ellipsis");
  }

  items.push(total);
  return items;
}

export default function Pagination({
  page,
  totalPages,
  basePath,
  queryParams,
}: PaginationProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [jumpValue, setJumpValue] = useState("");

  if (totalPages <= 1) return null;

  const buildPageUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(queryParams)) {
      if (val) params.set(key, val);
    }
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  };

  const handleJump = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = parseInt(jumpValue.trim(), 10);
    if (Number.isNaN(parsed)) return;

    const clamped = Math.min(totalPages, Math.max(1, parsed));
    setJumpValue("");
    if (clamped === page) return;

    startTransition(() => {
      router.push(buildPageUrl(clamped));
    });
  };

  const pageItems = getPageItems(page, totalPages);

  return (
    <div className="mt-10 sm:mt-14 border-t border-white/5 pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Numbered Page Navigation */}
      <div className="flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap">
        <Link
          href={page > 1 ? buildPageUrl(page - 1) : "#"}
          aria-disabled={page <= 1}
          aria-label="Previous page"
          className={`flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
            page > 1
              ? "border-white/10 bg-white/5 hover:bg-white/10 text-white active:scale-95"
              : "border-white/5 text-zinc-600 cursor-not-allowed pointer-events-none"
          }`}
        >
          <ChevronLeft size={15} />
          <span className="hidden sm:inline">Prev</span>
        </Link>

        {pageItems.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-xs text-zinc-500 select-none"
            >
              …
            </span>
          ) : (
            <Link
              key={item}
              href={buildPageUrl(item)}
              aria-current={item === page ? "page" : undefined}
              className={`min-w-[34px] sm:min-w-[38px] h-[34px] sm:h-[38px] px-2 flex items-center justify-center rounded-xl border text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                item === page
                  ? "bg-amber-500 border-amber-500 text-black shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                  : "border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white"
              }`}
            >
              {item}
            </Link>
          ),
        )}

        <Link
          href={page < totalPages ? buildPageUrl(page + 1) : "#"}
          aria-disabled={page >= totalPages}
          aria-label="Next page"
          className={`flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
            page < totalPages
              ? "border-white/10 bg-white/5 hover:bg-white/10 text-white active:scale-95"
              : "border-white/5 text-zinc-600 cursor-not-allowed pointer-events-none"
          }`}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={15} />
        </Link>
      </div>

      {/* Jump to Page Form */}
      <form
        onSubmit={handleJump}
        className="flex items-center gap-2 text-xs text-zinc-400"
      >
        <label htmlFor="jump-page-input" className="whitespace-nowrap">
          Go to page
        </label>
        <input
          id="jump-page-input"
          type="number"
          inputMode="numeric"
          min={1}
          max={totalPages}
          value={jumpValue}
          onChange={(e) => setJumpValue(e.target.value)}
          placeholder={String(page)}
          className="w-16 px-2.5 py-1.5 rounded-lg border border-white/10 bg-[#0e0e10] text-white text-center text-xs font-semibold placeholder-zinc-600 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-zinc-500 whitespace-nowrap">of {totalPages}</span>
        <button
          type="submit"
          disabled={isPending || !jumpValue.trim()}
          className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-500/30 text-amber-400 text-xs font-bold transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
        >
          {isPending ? <Loader2 size={12} className="animate-spin" /> : "Go"}
        </button>
      </form>
    </div>
  );
}
