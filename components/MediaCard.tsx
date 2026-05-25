"use client";

import { useState, useEffect } from "react";
import {
  Pencil,
  Trash2,
  Film,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
  X,
} from "lucide-react";
import { Movie } from "@/types";
import { deleteMovie } from "@/app/actions/mediaActions";
import MovieForm from "./MovieForm";
import { supabase } from "@/utils/supabase/client";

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
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const currentUser = session?.user ?? null;
      setUser(currentUser);
    };
    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    // Show confirmation modal instead of native confirm
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    await deleteMovie(movie.id);
    setIsDeleting(false);
    setShowConfirm(false);
  };

  // Determine progress label based on media type
  let progressLabel = "";
  if (movie.type === "series" || movie.type === "anime") {
    const s = movie.last_watched_season;
    const ep = movie.last_watched_episode;
    if (s && ep) {
      progressLabel = `S${s} E${ep}`;
    } else if (s) {
      progressLabel = `Season ${s}`;
    } else if (ep) {
      progressLabel = `Ep. ${ep}`;
    }
  } else if (movie.type === "manga" && movie.last_read_chapter) {
    progressLabel = `Ch. ${movie.last_read_chapter}`;
  }

  const statusConfig: Record<string, { label: string; className: string }> = {
    watching: {
      label: "Watching",
      className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    },
    completed: {
      label: "Completed",
      className: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    },
    on_hold: {
      label: "On Hold",
      className: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    },
    dropped: {
      label: "Dropped",
      className: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    },
    plan_to_watch: {
      label: "Plan to Watch",
      className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
    },
  };

  const statusInfo = movie.status
    ? statusConfig[movie.status.toLowerCase()] || {
        label: movie.status,
        className: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
      }
    : null;

  return (
    <>
      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div
            className="fixed inset-0"
            onClick={() => setIsEditing(false)}
            aria-hidden="true"
          />
          <div className="relative glass-modal max-w-2xl w-full p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 z-10 animate-slide-up">
            <button
              onClick={() => setIsEditing(false)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-amber-500 tracking-wider uppercase">
                Edit {movie.type}
              </h2>
              <p className="text-zinc-400 text-sm mt-1">
                Update the details for this {movie.type} in LastScene.
              </p>
            </div>
            <MovieForm
              initialData={movie}
              onClose={() => setIsEditing(false)}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div
            className="fixed inset-0"
            onClick={() => setShowConfirm(false)}
            aria-hidden="true"
          />
          <div className="relative glass-modal max-w-md w-full p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 z-10 animate-slide-up">
            <h3 className="text-xl font-bold text-amber-400 mb-4">
              Confirm Delete
            </h3>
            <p className="text-zinc-300 mb-6">
              Are you sure you want to delete "{movie.title}"? This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg bg-zinc-700 text-zinc-200 hover:bg-zinc-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-500 disabled:opacity-50 transition"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="group relative flex flex-col h-full rounded-2xl overflow-hidden border border-white/5 bg-[#0e0e10]/80 gold-glow-hover transition-all duration-300">
        {/* Poster Area */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
          {movie.poster_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={movie.poster_url}
              alt={`${movie.title} poster`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-800 flex flex-col items-center justify-center p-4 text-center">
              {(() => {
                const IconComponent = iconMap[movie.type] || Film;
                return (
                  <IconComponent size={40} className="text-amber-500/40 mb-3" />
                );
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
                  {movie.genre.split(",")[0]}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Details Area */}
        <div className="p-4 flex flex-col flex-1 bg-gradient-to-b from-transparent to-black/40">
          <h3
            className="text-base font-bold text-white tracking-tight group-hover:text-amber-400 transition-colors leading-snug break-words"
            title={movie.title || ""}
          >
            {movie.title}
          </h3>

          {(movie.release_year || movie.genre) && (
            <p className="text-xs text-zinc-400 mt-1.5 line-clamp-1">
              {movie.release_year && (
                <span className="font-semibold text-zinc-300 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                  {movie.release_year}
                </span>
              )}
              {movie.release_year && movie.genre && (
                <span className="mx-2 text-zinc-600">•</span>
              )}
              {movie.genre && <span>{movie.genre}</span>}
            </p>
          )}

          {/* Watchlist & Progress Section */}
          {(movie.user_rating || statusInfo || progressLabel) && (
            <div className="mt-3 pt-3 border-t border-white/5 flex flex-wrap items-center gap-1.5">
              {movie.user_rating && (
                <span className="flex items-center gap-0.5 text-[10px] font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  ★ {movie.user_rating}
                </span>
              )}
              {statusInfo && (
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase tracking-wider ${statusInfo.className}`}
                >
                  {statusInfo.label}
                </span>
              )}
              {progressLabel && (
                <span className="text-[10px] font-extrabold text-zinc-300 bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase tracking-wider">
                  {progressLabel}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
