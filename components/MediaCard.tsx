"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Pencil,
  Trash2,
  Film,
  Clapperboard,
  Tv,
  Swords,
  BookOpen,
  X,
  Heart,
  Loader2,
  Plus,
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

export default function MovieCard({
  movie,
  showTypeBadge = false,
  isAuthenticated,
}: {
  movie: Movie;
  showTypeBadge?: boolean;
  isAuthenticated?: boolean;
}) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingNextSeason, setIsAddingNextSeason] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();
  const isSeasonal =
    movie.media_type === "series" || movie.media_type === "anime";
  const nextSeasonNumber =
    (movie.last_watched_season && movie.last_watched_season > 0
      ? movie.last_watched_season
      : 1) + 1;
  const [clientAuthed, setClientAuthed] = useState<boolean>(
    Boolean(isAuthenticated),
  );
  const canEdit = isAuthenticated ?? clientAuthed;

  useEffect(() => {
    if (isAuthenticated !== undefined) return;

    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setClientAuthed(Boolean(session?.user));
    };
    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setClientAuthed(Boolean(session?.user));
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isAuthenticated]);

  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing && !isAddingNextSeason && !showDetail && !showConfirm)
      return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isEditing) setIsEditing(false);
        else if (isAddingNextSeason) setIsAddingNextSeason(false);
        else if (showConfirm) setShowConfirm(false);
        else if (showDetail) setShowDetail(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditing, isAddingNextSeason, showDetail, showConfirm]);

  const handleDelete = async () => {
    setDeleteError(null);
    setShowConfirm(true);
  };

  const handleEditSuccess = () => {
    setIsEditing(false);
    startRefresh(() => {
      router.refresh();
    });
  };

  const handleNextSeasonSuccess = () => {
    setIsAddingNextSeason(false);
    startRefresh(() => {
      router.refresh();
    });
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    const result = await deleteMovie(movie.id);
    setIsDeleting(false);
    if (result?.error) {
      setDeleteError(result.error);
      return;
    }
    setShowConfirm(false);
    startRefresh(() => {
      router.refresh();
    });
  };

  // Determine progress label based on media type
  let progressLabel = "";
  if (movie.media_type === "series" || movie.media_type === "anime") {
    const s = movie.last_watched_season;
    const ep = movie.last_watched_episode;
    const total = movie.total_episodes;
    if (s && ep && total) {
      progressLabel = `S${s} • ${ep}/${total}`;
    } else if (ep && total) {
      progressLabel = `Ep. ${ep}/${total}`;
    } else if (s && ep) {
      progressLabel = `S${s} E${ep}`;
    } else if (s && total) {
      progressLabel = `S${s} (${total} eps)`;
    } else if (s) {
      progressLabel = `Season ${s}`;
    } else if (ep) {
      progressLabel = `Ep. ${ep}`;
    } else if (total) {
      progressLabel = `${total} eps`;
    }
  } else if (movie.media_type === "manga" && movie.last_read_chapter) {
    progressLabel = `Ch. ${movie.last_read_chapter}`;
  }

  const episodePercent =
    (movie.media_type === "series" || movie.media_type === "anime") &&
    movie.last_watched_episode &&
    movie.total_episodes &&
    movie.total_episodes > 0
      ? Math.min(
          100,
          Math.round((movie.last_watched_episode / movie.total_episodes) * 100),
        )
      : null;

  const normalizedStatus = (movie.status || "unwatched").toLowerCase();
  const isCompleted =
    normalizedStatus === "completed" || normalizedStatus === "complete";
  const isWatching = normalizedStatus === "watching";
  const isOnHold = normalizedStatus === "on_hold";
  const isDropped = normalizedStatus === "dropped";

  const statusConfig: Record<string, { label: string; className: string }> = {
    watching: {
      label: movie.media_type === "manga" ? "Reading" : "Watching",
      className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
    },
    completed: {
      label: movie.media_type === "movie" ? "Watched" : "Completed",
      className: "bg-sky-500/15 text-sky-300 border-sky-500/35",
    },
    complete: {
      label: movie.media_type === "movie" ? "Watched" : "Completed",
      className: "bg-sky-500/15 text-sky-300 border-sky-500/35",
    },
    on_hold: {
      label: "On Hold",
      className: "bg-orange-500/15 text-orange-300 border-orange-500/35",
    },
    dropped: {
      label: "Dropped",
      className: "bg-rose-500/15 text-rose-300 border-rose-500/35",
    },
    unwatched: {
      label: movie.media_type === "manga" ? "Unread" : "Unwatched",
      className: "bg-zinc-900/80 text-zinc-500 border-white/10",
    },
    plan_to_watch: {
      label: movie.media_type === "manga" ? "Unread" : "Unwatched",
      className: "bg-zinc-900/80 text-zinc-500 border-white/10",
    },
  };

  const cardBorderClass = isCompleted
    ? "border-sky-500/20"
    : isWatching
      ? "border-emerald-500/25"
      : isOnHold
        ? "border-orange-500/20"
        : isDropped
          ? "border-rose-500/20"
          : "border-white/5";

  const bottomBarClass = isCompleted
    ? "bg-gradient-to-r from-sky-500/70 via-sky-400 to-sky-500/70"
    : isWatching
      ? "bg-gradient-to-r from-emerald-500/70 via-emerald-400 to-emerald-500/70"
      : isOnHold
        ? "bg-gradient-to-r from-orange-500/60 via-orange-400 to-orange-500/60"
        : isDropped
          ? "bg-gradient-to-r from-rose-500/60 via-rose-400 to-rose-500/60"
          : "bg-white/[0.04]";

  const statusInfo = movie.status
    ? statusConfig[movie.status.toLowerCase()] || {
        label: movie.status,
        className: "bg-zinc-500/10 text-zinc-300 border-zinc-500/20",
      }
    : null;

  const genreList = movie.genres
    ? movie.genres
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean)
    : [];

  return (
    <>
      {/* Detail Modal */}
      {showDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div
            className="fixed inset-0"
            onClick={() => setShowDetail(false)}
            aria-hidden="true"
          />
          <div className="relative glass-modal max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 z-10 animate-slide-up">
            <button
              onClick={() => setShowDetail(false)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
              aria-label="Close detail modal"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col sm:flex-row gap-6">
              {/* Poster */}
              <div className="w-40 sm:w-48 aspect-[2/3] rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shrink-0 mx-auto sm:mx-0">
                {movie.poster_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={movie.poster_url}
                    alt={`${movie.title} poster`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-800">
                    {(() => {
                      const IconComponent = iconMap[movie.media_type] || Film;
                      return (
                        <IconComponent
                          size={40}
                          className="text-amber-500/40 mb-3"
                        />
                      );
                    })()}
                    <span className="text-xs uppercase tracking-widest text-zinc-500 font-semibold">
                      No Poster
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 mb-2 pr-8">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    {movie.media_type}
                  </span>
                  {movie.release_year && (
                    <span className="text-xs font-semibold text-zinc-300 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                      {movie.release_year}
                    </span>
                  )}
                  {movie.is_favorite && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                      <Heart size={10} className="fill-rose-500 text-rose-500" />
                      Favorite
                    </span>
                  )}
                </div>

                <h2 className="text-2xl font-black text-white tracking-tight leading-snug">
                  {movie.title}
                </h2>

                {movie.genres && (
                  <p className="text-xs text-zinc-400 mt-2">{movie.genres}</p>
                )}

                {(movie.user_rating || statusInfo || progressLabel) && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {movie.user_rating && (
                      <span className="flex items-center gap-1 text-xs font-extrabold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                        ★ {movie.user_rating} / 10
                      </span>
                    )}
                    {statusInfo && (
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                    )}
                    {progressLabel && (
                      <span className="text-xs font-extrabold text-zinc-200 bg-white/5 px-2.5 py-1 rounded-lg border border-white/10 uppercase tracking-wider">
                        {progressLabel}
                      </span>
                    )}
                  </div>
                )}

                {episodePercent !== null && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
                      <span>Episode Progress</span>
                      <span className="font-bold text-amber-400">
                        {movie.last_watched_episode} / {movie.total_episodes} (
                        {episodePercent}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all"
                        style={{ width: `${episodePercent}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-white/10 flex-1">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 mb-2">
                    Synopsis
                  </h4>
                  {movie.summary ? (
                    <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                      {movie.summary}
                    </p>
                  ) : (
                    <p className="text-sm text-zinc-500 italic">
                      No synopsis available for this title.
                    </p>
                  )}
                </div>

                {canEdit && (
                  <div className="mt-6 pt-4 border-t border-white/5 flex flex-wrap justify-end gap-2">
                    {isSeasonal && (
                      <button
                        onClick={() => {
                          setShowDetail(false);
                          setIsAddingNextSeason(true);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>Season {nextSeasonNumber}</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setShowDetail(false);
                        setIsEditing(true);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 hover:text-amber-400 text-xs font-semibold border border-white/10 transition-all cursor-pointer"
                    >
                      <Pencil size={14} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowDetail(false);
                        handleDelete();
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20 transition-all cursor-pointer"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="fixed inset-0" aria-hidden="true" />
          <div className="relative glass-modal max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 z-10 animate-slide-up">
            <button
              onClick={() => setIsEditing(false)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-amber-500 tracking-wider uppercase">
                Edit {movie.media_type}
              </h2>
              <p className="text-zinc-400 text-sm mt-1">
                Update the details for this {movie.media_type} in LastScene.
              </p>
            </div>
            <MovieForm
              initialData={movie}
              onClose={() => setIsEditing(false)}
              onSuccess={handleEditSuccess}
            />
          </div>
        </div>
      )}

      {/* Add Next Season Modal */}
      {isAddingNextSeason && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="fixed inset-0" aria-hidden="true" />
          <div className="relative glass-modal max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 z-10 animate-slide-up">
            <button
              onClick={() => setIsAddingNextSeason(false)}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-amber-500 tracking-wider uppercase">
                Add Season {nextSeasonNumber}
              </h2>
              <p className="text-zinc-400 text-sm mt-1">
                Create a separate card for Season {nextSeasonNumber} of{" "}
                {movie.title}.
              </p>
            </div>
            <MovieForm
              defaultType={movie.media_type}
              prefillData={{
                title: movie.title,
                genres: movie.genres,
                poster_url: movie.poster_url,
                summary: movie.summary,
                media_type: movie.media_type,
                external_source: movie.external_source,
                external_id: movie.external_id
                  ? movie.external_id.replace(/:s\d+$/i, "")
                  : null,
                last_watched_season: nextSeasonNumber,
                status: "unwatched",
              }}
              onClose={() => setIsAddingNextSeason(false)}
              onSuccess={handleNextSeasonSuccess}
            />
          </div>
        </div>
      )}

      {/* Collection Refresh Loading Overlay */}
      {isRefreshing && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
        >
          <div className="glass-modal flex flex-col items-center gap-3 rounded-2xl border border-amber-500/25 px-8 py-6 shadow-2xl shadow-black/80">
            <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
            <p className="text-sm font-bold tracking-wide text-white">
              Updating {movie.media_type} collection...
            </p>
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
              Are you sure you want to delete &ldquo;{movie.title}&rdquo;? This
              action cannot be undone.
            </p>
            {deleteError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-xs font-medium mb-4">
                {deleteError}
              </div>
            )}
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

      <div
        onClick={() => {
          const selection = window.getSelection();
          if (selection && selection.toString().trim().length > 0) return;
          setShowDetail(true);
        }}
        className={`group relative flex flex-col h-full rounded-2xl overflow-hidden border ${cardBorderClass} bg-[#0e0e10]/80 gold-glow-hover transition-all duration-300 cursor-pointer`}
      >
        {/* Poster Area */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
          {movie.is_favorite && (
            <div
              className="absolute top-3 left-3 z-20 flex items-center justify-center w-8 h-8 rounded-xl bg-black/70 backdrop-blur-md border border-rose-500/40 shadow-[0_4px_14px_rgba(244,63,94,0.3)]"
              title="Favorite"
            >
              <Heart size={14} className="fill-rose-500 text-rose-500" />
            </div>
          )}
          {showTypeBadge && (
            <span className="absolute top-3 right-3 z-20 px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-widest bg-black/75 backdrop-blur-md text-amber-400 border border-amber-500/30 group-hover:opacity-0 transition-opacity duration-200">
              {movie.media_type}
            </span>
          )}
          {isSeasonal && movie.last_watched_season ? (
            <span className="absolute bottom-2.5 right-2.5 z-20 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-black/80 backdrop-blur-md text-amber-400 border border-amber-500/35 shadow-md">
              S{movie.last_watched_season}
            </span>
          ) : null}
          {movie.poster_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={movie.poster_url}
              alt={`${movie.title} poster`}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-800 flex flex-col items-center justify-center p-4 text-center">
              {(() => {
                const IconComponent = iconMap[movie.media_type] || Film;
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
            {canEdit && (
              <div className="flex justify-end gap-2 self-end">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditing(true);
                  }}
                  className="p-2.5 text-white/80 bg-zinc-900/90 hover:text-amber-400 hover:bg-zinc-800 rounded-xl backdrop-blur-md shadow-lg border border-white/5 transition-all active:scale-95"
                  aria-label="Edit Movie"
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete();
                  }}
                  disabled={isDeleting}
                  className="p-2.5 text-white/80 bg-zinc-900/90 hover:text-red-500 hover:bg-zinc-800 rounded-xl backdrop-blur-md shadow-lg border border-white/5 transition-all active:scale-95 disabled:opacity-50"
                  aria-label="Delete Movie"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}

            {/* Optional: Genre overlaid at bottom on hover */}
            {movie.genres && (
              <div className="self-start">
                <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-500 text-black px-2.5 py-1 rounded-md shadow-lg">
                  {movie.genres.split(",")[0]}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Details Area */}
        <div className="p-4 flex flex-col flex-1 bg-gradient-to-b from-transparent to-black/40">
          <h3
            className="text-base font-bold text-white tracking-tight group-hover:text-amber-400 transition-colors leading-snug break-words cursor-text select-text w-fit"
            title={movie.title || ""}
          >
            {movie.title}
          </h3>

          {(movie.release_year || genreList.length > 0) && (
            <div className="mt-1.5 mb-2.5 flex flex-wrap items-center gap-1">
              {movie.release_year && (
                <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-300 bg-white/5 px-1.5 py-0.5 rounded border border-white/5 leading-tight">
                  {movie.release_year}
                </span>
              )}
              {genreList[0] && (
                <span className="text-[10px] font-medium text-zinc-300 bg-white/[0.04] px-1.5 py-0.5 rounded-md border border-white/[0.07] leading-tight">
                  {genreList[0]}
                </span>
              )}
              {genreList[1] && (
                <span className="hidden sm:inline-block text-[10px] font-medium text-zinc-300 bg-white/[0.04] px-1.5 py-0.5 rounded-md border border-white/[0.07] leading-tight">
                  {genreList[1]}
                </span>
              )}
              {genreList.length > 1 && (
                <span className="sm:hidden text-[10px] font-semibold text-amber-400/90 bg-amber-500/10 px-1.5 py-0.5 rounded-md border border-amber-500/20 leading-tight">
                  +{genreList.length - 1}
                </span>
              )}
              {genreList.length > 2 && (
                <span className="hidden sm:inline-block text-[10px] font-semibold text-amber-400/90 bg-amber-500/10 px-1.5 py-0.5 rounded-md border border-amber-500/20 leading-tight">
                  +{genreList.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Watchlist & Progress Section */}
          {(movie.user_rating || statusInfo || progressLabel) && (
            <div className="mt-auto pt-3 border-t border-white/5 flex flex-wrap items-center gap-1.5">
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

        {/* Bottom Status Accent Bar */}
        <div className={`h-[3px] w-full shrink-0 ${bottomBarClass}`} />
      </div>
    </>
  );
}
