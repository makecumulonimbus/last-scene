export default function CollectionLoading() {
  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      <div className="projector-glow" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Skeleton */}
        <header className="py-6 sm:py-8 border-b border-white/5 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-5 w-16 rounded bg-white/10 animate-pulse" />
            <div className="hidden md:flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-8 w-20 rounded-lg bg-white/5 animate-pulse"
                />
              ))}
            </div>
          </div>
          <div className="h-9 w-28 rounded-xl bg-white/10 animate-pulse" />
        </header>

        {/* Hero Skeleton */}
        <div className="mb-8 flex items-center justify-between">
          <div className="space-y-2.5">
            <div className="h-9 w-36 rounded-xl bg-white/10 animate-pulse" />
            <div className="h-4 w-64 rounded bg-white/5 animate-pulse" />
          </div>
          <div className="h-11 w-32 rounded-xl bg-amber-500/20 animate-pulse" />
        </div>

        {/* Search & Filters Skeleton */}
        <div className="bg-[#0e0e10]/60 p-4 rounded-2xl border border-white/5 mb-8 flex gap-3">
          <div className="h-10 flex-1 rounded-xl bg-white/5 animate-pulse" />
          <div className="h-10 w-24 rounded-xl bg-amber-500/20 animate-pulse" />
          <div className="h-10 w-24 rounded-xl bg-white/5 animate-pulse" />
        </div>

        {/* 5-Column Grid Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {Array.from({ length: 10 }).map((_, idx) => (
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
      </div>
    </div>
  );
}
