export default function HomeLoading() {
  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      <div className="projector-glow" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Skeleton */}
        <header className="py-8 flex items-center justify-between border-b border-white/5 mb-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 animate-pulse" />
            <div className="h-5 w-32 rounded bg-white/10 animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-24 rounded-xl bg-white/5 animate-pulse" />
            <div className="h-9 w-28 rounded-xl bg-white/10 animate-pulse" />
          </div>
        </header>

        {/* Hero Skeleton */}
        <div className="text-center max-w-3xl mx-auto mb-20 flex flex-col items-center gap-4">
          <div className="h-12 sm:h-14 w-3/4 rounded-2xl bg-white/10 animate-pulse" />
          <div className="h-4 w-2/3 rounded bg-white/5 animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-white/5 animate-pulse" />
        </div>

        {/* 4 Category Cards Skeleton */}
        <section className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <span className="h-6 w-1 bg-amber-500/40 rounded-full" />
            <div className="h-3.5 w-36 rounded bg-white/10 animate-pulse" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-[#0e0e10]/80 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-white/5 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/10 animate-pulse" />
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="h-7 w-12 rounded-lg bg-white/10 animate-pulse" />
                    <div className="h-2.5 w-9 rounded bg-white/5 animate-pulse" />
                  </div>
                </div>
                <div className="h-5 w-24 rounded bg-white/10 animate-pulse" />
                <div className="h-3.5 w-full rounded bg-white/5 animate-pulse" />
                <div className="pt-4 h-3.5 w-24 rounded bg-amber-500/15 animate-pulse" />
              </div>
            ))}
          </div>
        </section>

        {/* Up Next Skeleton */}
        <section>
          <div className="flex items-center gap-3 mb-8">
            <span className="h-6 w-1 bg-amber-500/40 rounded-full" />
            <div className="h-3.5 w-24 rounded bg-white/10 animate-pulse" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className={`rounded-2xl overflow-hidden border border-white/5 bg-[#0e0e10]/80 ${
                  idx === 4 ? "hidden lg:block" : ""
                }`}
              >
                <div className="aspect-[2/3] w-full bg-white/[0.06] animate-pulse" />
                <div className="p-4 space-y-2.5">
                  <div className="h-4 w-3/4 rounded bg-white/10 animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-white/5 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
