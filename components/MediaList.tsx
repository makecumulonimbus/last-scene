import { Movie, MediaType } from "@/types";
import MediaCard from "./MediaCard";
import { Film, Clapperboard, Tv, Swords, BookOpen } from "lucide-react";

type MovieListProps = {
  items: Movie[];
  emptyMessage?: string;
  type?: MediaType;
  isAuthenticated?: boolean;
};

const iconMap = {
  movie: Clapperboard,
  series: Tv,
  anime: Swords,
  manga: BookOpen,
};

export default function MovieList({
  items,
  emptyMessage,
  type,
  isAuthenticated,
}: MovieListProps) {
  const IconComponent = type ? iconMap[type] : Film;

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-20 bg-[#0e0e10]/40 rounded-3xl border border-white/5 shadow-inner max-w-lg mx-auto p-8 flex flex-col items-center animate-fade-in">
        <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500 mb-6 border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
          <IconComponent size={28} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2 tracking-wide uppercase">
          Vault is Empty
        </h3>
        <p className="text-zinc-500 text-sm max-w-xs leading-relaxed mb-6">
          {emptyMessage ||
            `You haven't archived any ${type || "items"} yet. Start by adding one!`}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 animate-fade-in">
      {items.map((item: Movie) => (
        <MediaCard
          key={item.id}
          movie={item}
          isAuthenticated={isAuthenticated}
        />
      ))}
    </div>
  );
}
