"use client";

import { useState } from "react";
import { addMovie, updateMovie } from "@/app/actions/mediaActions";
import { Movie, MediaType } from "@/types";
import {
  Film,
  Calendar,
  Image as ImageIcon,
  Tag,
  Tv,
  Star,
  Eye,
} from "lucide-react";

type MovieFormProps = {
  initialData?: Movie;
  defaultType?: MediaType;
  onClose?: () => void;
};

export default function MovieForm({
  initialData,
  defaultType = "movie",
  onClose,
}: MovieFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState(initialData?.poster_url || "");
  // New fields for rating and progress
  const [userRating, setUserRating] = useState(initialData?.user_rating ?? "");
  const [status, setStatus] = useState(initialData?.status ?? "");
  const [season, setSeason] = useState(initialData?.last_watched_season ?? "");
  const [episode, setEpisode] = useState(
    initialData?.last_watched_episode ?? "",
  );
  const [chapter, setChapter] = useState(initialData?.last_read_chapter ?? "");
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    let result;
    if (initialData) {
      result = await updateMovie(initialData.id, formData);
    } else {
      result = await addMovie(formData);
    }

    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      if (onClose) onClose();
      if (!initialData) {
        (e.target as HTMLFormElement).reset();
        setPosterUrl("");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Inputs */}
        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-1  gap-4">
            <div>
              <label
                htmlFor="title"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <Film size={14} className="text-amber-500" />
                Title <span className="text-amber-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                defaultValue={initialData?.title || ""}
                required
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                placeholder="e.g. Interstellar"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2  gap-4">
            <div>
              <label
                htmlFor="type"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <Tv size={14} className="text-amber-500" />
                Media Type
              </label>
              <select
                id="type"
                name="type"
                disabled={!!initialData?.type || !!defaultType}
                defaultValue={initialData?.type || defaultType}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#141417] text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="movie">Movie</option>
                <option value="series">Series</option>
                <option value="anime">Anime</option>
                <option value="manga">Manga</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="status"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <Eye size={14} className="text-amber-500" /> Status
              </label>
              <select
                id="status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-[#141417] text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="">Select status</option>
                <option value="watching">Watching</option>
                <option value="completed">Completed</option>
                <option value="plan_to_watch">Plan to Watch</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="genre"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <Tag size={14} className="text-amber-500" />
                Genre
              </label>
              <input
                type="text"
                id="genre"
                name="genre"
                defaultValue={initialData?.genre || ""}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                placeholder="Sci-Fi, Adventure"
              />
            </div>

            <div>
              <label
                htmlFor="release_year"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <Calendar size={14} className="text-amber-500" />
                Release Year
              </label>
              <input
                type="number"
                id="release_year"
                name="release_year"
                defaultValue={initialData?.release_year || ""}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                placeholder="2014"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="poster_url"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
            >
              <ImageIcon size={14} className="text-amber-500" />
              Poster Image URL
            </label>
            <input
              type="url"
              id="poster_url"
              name="poster_url"
              value={posterUrl}
              onChange={(e) => setPosterUrl(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
              placeholder="https://image.tmdb.org/t/p/w500/..."
            />
          </div>

          {/* Rating */}
          <div>
            <label
              htmlFor="user_rating"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
            >
              <Star size={14} className="text-amber-500" /> Rating
            </label>
            <input
              type="number"
              id="user_rating"
              name="user_rating"
              min={0}
              max={10}
              step={0.5}
              value={userRating}
              onChange={(e) => setUserRating(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
              placeholder="Rating 0‑10"
            />
          </div>

          {/* Status */}

          {/* Conditional fields based on media type */}
          {((initialData?.type || defaultType) === "series" ||
            (initialData?.type || defaultType) === "anime") && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="last_watched_season"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
                >
                  Season
                </label>
                <input
                  type="number"
                  id="last_watched_season"
                  name="last_watched_season"
                  min={0}
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  placeholder="Season number"
                />
              </div>
              <div>
                <label
                  htmlFor="last_watched_episode"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
                >
                  Episode
                </label>
                <input
                  type="number"
                  id="last_watched_episode"
                  name="last_watched_episode"
                  min={0}
                  value={episode}
                  onChange={(e) => setEpisode(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  placeholder="Episode number"
                />
              </div>
            </div>
          )}

          {(initialData?.type || defaultType) === "manga" && (
            <div>
              <label
                htmlFor="last_read_chapter"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                Chapter
              </label>
              <input
                type="number"
                id="last_read_chapter"
                name="last_read_chapter"
                min={0}
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                placeholder="Chapter number"
              />
            </div>
          )}

          <div></div>
        </div>

        {/* Right Side: Poster Preview */}
        <div className="flex flex-col items-center ">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 self-start">
            Poster Preview
          </span>
          <div className="w-full aspect-[2/3] max-w-[160px] rounded-xl border border-white/10 bg-white/5 overflow-hidden flex flex-col items-center justify-center relative shadow-inner group">
            {posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={posterUrl}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="text-center p-4">
                <ImageIcon size={28} className="text-gray-600 mx-auto mb-2" />
                <span className="text-xs text-gray-500">No Image</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-black bg-amber-500 hover:bg-amber-400 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)]"
        >
          {loading
            ? "Saving..."
            : initialData
              ? "Update Archive"
              : "Add to Vault"}
        </button>
      </div>
    </form>
  );
}
