'use client';

import { useState, useEffect } from 'react';
import { Pencil, Trash2, Film, Clapperboard, Tv, Swords, BookOpen } from 'lucide-react';
import { Movie } from '@/types';
import { deleteMovie } from '@/app/actions/movieActions';
import MovieForm from './MovieForm';
import { supabase } from '@/lib/supabase';

const iconMap = {
  movie: Clapperboard,
  series: Tv,
  anime: Swords,
  manga: BookOpen,
};

export default function MovieCard({ movie }: { movie: Movie }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete "${movie.title}"?`)) {
      setIsDeleting(true);
      await deleteMovie(movie.id);
      setIsDeleting(false);
    }
  };

  if (isEditing) {
    return (
      <div className="glass-modal rounded-2xl p-6 border border-amber-500/30 shadow-[0_0_30px_rgba(245,158,11,0.1)] transition-all">
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
          <h3 className="text-lg font-bold text-amber-500 tracking-wider uppercase">Edit Film</h3>
        </div>
        <MovieForm initialData={movie} onClose={() => setIsEditing(false)} />
      </div>
    );
  }

  return (
    <div className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/5 bg-[#0e0e10]/80 gold-glow-hover transition-all duration-300">
      {/* Poster Area */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
        {movie.poster_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={movie.poster_url}
            alt={`${movie.title} poster`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-800 flex flex-col items-center justify-center p-4 text-center">
            {(() => {
              const IconComponent = iconMap[movie.type] || Film;
              return <IconComponent size={40} className="text-amber-500/40 mb-3" />;
            })()}
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold max-w-[80%] line-clamp-2">
              {movie.title}
            </span>
          </div>
        )}

        {/* Hover Overlay containing Actions */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 z-10">
          {/* Top action buttons */}
          {user && (
            <div className="flex justify-end gap-2 self-end">
              <button
                onClick={() => setIsEditing(true)}
                className="p-2.5 text-white/80 bg-zinc-900/90 hover:text-amber-400 hover:bg-zinc-800 rounded-xl backdrop-blur-md shadow-lg border border-white/5 transition-all active:scale-95"
                aria-label="Edit Movie"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-2.5 text-white/80 bg-zinc-900/90 hover:text-red-500 hover:bg-zinc-800 rounded-xl backdrop-blur-md shadow-lg border border-white/5 transition-all active:scale-95 disabled:opacity-50"
                aria-label="Delete Movie"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}

          {/* Optional: Genre overlaid at bottom on hover */}
          {movie.genre && (
            <div className="self-start">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-500 text-black px-2.5 py-1 rounded-md shadow-lg">
                {movie.genre.split(',')[0]}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Details Area */}
      <div className="p-4 flex flex-col flex-1 bg-gradient-to-b from-transparent to-black/40">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-white tracking-tight group-hover:text-amber-400 transition-colors line-clamp-1">
            {movie.title}
          </h3>
          {movie.release_year && (
            <span className="text-xs font-semibold text-zinc-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5 flex-shrink-0">
              {movie.release_year}
            </span>
          )}
        </div>

        {movie.genre && (
          <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
            {movie.genre}
          </p>
        )}
      </div>
    </div>
  );
}
