export default function DashboardLoading() {
  return (
    <div className="relative min-h-screen bg-[#030303] text-zinc-100 font-sans pb-24 overflow-hidden">
      <div className="projector-glow" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Skeleton */}
        <header className="py-6 sm:py-8 border-b border-white/5 mb-8 flex items-center justify-between">
          <div className="h-5 w-20 rounded bg-white/10 animate-pulse" />
          <div className="h-9 w-28 rounded-xl bg-white/10 animate-pulse" />
        </header>

        {/* Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 animate-pulse" />
          <div className="h-8 w-48 rounded-xl bg-white/10 animate-pulse" />
        </div>

        {/* 4 KPI Cards Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-5 space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="h-3 w-20 rounded bg-white/10 animate-pulse" />
                <div className="w-8 h-8 rounded-lg bg-white/5 animate-pulse" />
              </div>
              <div className="h-9 w-20 rounded-lg bg-white/10 animate-pulse" />
            </div>
          ))}
        </div>

        {/* 2 Chart Cards Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 h-64 animate-pulse" />
          <div className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 h-64 animate-pulse" />
        </div>

        {/* 3 Chart Cards Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#0e0e10]/80 border border-white/5 rounded-2xl p-6 h-64 animate-pulse"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
