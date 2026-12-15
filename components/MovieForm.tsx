"use client";

import { useState, useEffect, useRef } from "react";
import { addMovie, updateMovie } from "@/app/actions/mediaActions";
import type { MediaSearchResult } from "@/app/api/media-search/route";
import { type FixedGenre, normalizeGenres } from "@/utils/genres";
import GenrePicker from "./GenrePicker";
import YearPicker from "./YearPicker";
import RatingPicker from "./RatingPicker";
import { Movie, MediaType } from "@/types";
import {
  Film,
  Calendar,
  Image as ImageIcon,
  Tag,
  Star,
  Eye,
  Loader2,
  Sparkles,
  X,
  Heart,
  AlignLeft,
} from "lucide-react";

const SOURCE_LABELS: Record<MediaSearchResult["source"], string> = {
  tmdb: "TMDB",
  anilist: "AniList",
  jikan: "MAL",
  itunes: "iTunes",
  tvmaze: "TVMaze",
};

type MovieFormProps = {
  initialData?: Movie;
  prefillData?: Partial<Movie>;
  defaultType?: MediaType;
  onClose?: () => void;
  onSuccess?: () => void;
};

export default function MovieForm({
  initialData,
  prefillData,
  defaultType = "movie",
  onClose,
  onSuccess,
}: MovieFormProps) {
  const seed = initialData ?? prefillData;
  const mediaType: MediaType = seed?.media_type || defaultType;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(seed?.title || "");
  const [selectedGenres, setSelectedGenres] = useState<FixedGenre[]>(() =>
    normalizeGenres(seed?.genres),
  );
  const [releaseYear, setReleaseYear] = useState(
    seed?.release_year ? String(seed.release_year) : "",
  );
  const [posterUrl, setPosterUrl] = useState(seed?.poster_url || "");
  const [summary, setSummary] = useState(seed?.summary || "");
  const [externalSource, setExternalSource] = useState(
    seed?.external_source || "",
  );
  const [externalId, setExternalId] = useState(seed?.external_id || "");
  // New fields for rating and progress
  const [userRating, setUserRating] = useState(seed?.user_rating ?? "");
  const [status, setStatus] = useState(() => {
    const raw = seed?.status?.toLowerCase();
    if (!raw || raw === "plan_to_watch") return "unwatched";
    if (raw === "complete") return "completed";
    return raw;
  });
  const [isFavorite, setIsFavorite] = useState(Boolean(seed?.is_favorite));
  const [season, setSeason] = useState(() => {
    if (seed?.last_watched_season !== undefined && seed?.last_watched_season !== null) {
      return String(seed.last_watched_season);
    }
    if (!initialData && (mediaType === "series" || mediaType === "anime")) {
      return "1";
    }
    return "";
  });
  const [episode, setEpisode] = useState(seed?.last_watched_episode ?? "");
  const [totalEpisodes, setTotalEpisodes] = useState(
    seed?.total_episodes ?? "",
  );
  const [chapter, setChapter] = useState(seed?.last_read_chapter ?? "");

  // Title autocomplete state
  const [suggestions, setSuggestions] = useState<MediaSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const shouldSearchRef = useRef(false);
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!shouldSearchRef.current) {
      return;
    }

    const trimmed = title.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/media-search?q=${encodeURIComponent(trimmed)}&type=${encodeURIComponent(mediaType)}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();
        const items: MediaSearchResult[] = Array.isArray(data.results)
          ? data.results
          : [];
        setSuggestions(items);
        setShowDropdown(items.length > 0);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSuggestions([]);
          setShowDropdown(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [title, mediaType]);

  const handleSelectSuggestion = (item: MediaSearchResult) => {
    shouldSearchRef.current = false;
    setTitle(item.title);
    setSelectedGenres(normalizeGenres(item.genres));
    if (item.release_year) setReleaseYear(String(item.release_year));
    if (item.poster_url) setPosterUrl(item.poster_url);
    if (item.total_episodes) setTotalEpisodes(String(item.total_episodes));
    setSummary(item.summary || "");
    setExternalSource(item.source || "");
    setExternalId(item.external_id || "");
    setShowDropdown(false);
    setSuggestions([]);
  };

  const syncEpisodeStatus = (epVal: string | number, totalVal: string | number) => {
    const ep = Number(epVal);
    const total = Number(totalVal);
    if (ep > 0 && total > 0 && ep >= total) {
      setStatus("completed");
    } else if (ep > 0) {
      setStatus("watching");
    }
  };

  const handleEpisodeChange = (val: string) => {
    setEpisode(val);
    syncEpisodeStatus(val, totalEpisodes);
  };

  const handleTotalEpisodesChange = (val: string) => {
    setTotalEpisodes(val);
    syncEpisodeStatus(episode, val);
  };

  const handleChapterChange = (val: string) => {
    setChapter(val);
    if (
      Number(val) > 0 &&
      (!status || status === "unwatched" || status === "plan_to_watch")
    ) {
      setStatus("watching");
    }
  };

  const handleRatingChange = (val: string) => {
    setUserRating(val);
    if (val.trim() !== "") {
      setStatus("completed");
    }
  };

  const statusOptions =
    mediaType === "movie"
      ? [
          { value: "unwatched", label: "Unwatched" },
          { value: "completed", label: "Watched" },
        ]
      : mediaType === "manga"
        ? [
            { value: "unwatched", label: "Unread" },
            { value: "watching", label: "Reading" },
            { value: "completed", label: "Completed" },
          ]
        : [
            { value: "unwatched", label: "Unwatched" },
            { value: "watching", label: "Watching" },
            { value: "completed", label: "Completed" },
          ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    const formData = new FormData(e.currentTarget);
    setShowDropdown(false);
    setLoading(true);
    setError(null);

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
      if (onSuccess) {
        onSuccess();
      } else if (onClose) {
        onClose();
      }
      if (!initialData) {
        (e.target as HTMLFormElement).reset();
        shouldSearchRef.current = false;
        setTitle("");
        setSelectedGenres([]);
        setReleaseYear("");
        setPosterUrl("");
        setSummary("");
        setExternalSource("");
        setExternalId("");
        setIsFavorite(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <input type="hidden" name="media_type" value={mediaType} />
      <input type="hidden" name="external_source" value={externalSource} />
      <input type="hidden" name="external_id" value={externalId} />
      <input
        type="hidden"
        name="is_favorite"
        value={isFavorite ? "true" : "false"}
      />
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <fieldset
        disabled={loading}
        className="min-w-0 border-0 p-0 m-0 disabled:opacity-60 disabled:pointer-events-none transition-opacity"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Inputs */}
        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-1  gap-4">
            <div ref={dropdownContainerRef} className="relative">
              <label
                htmlFor="title"
                className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <span className="flex items-center gap-2">
                  <Film size={14} className="text-amber-500" />
                  Title <span className="text-amber-500">*</span>
                </span>
                <span className="flex items-center gap-1 text-[10px] font-medium normal-case tracking-normal text-zinc-500">
                  <Sparkles size={11} className="text-amber-500/70" />
                  Type to auto-fill
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={title}
                  onChange={(e) => {
                    shouldSearchRef.current = true;
                    setTitle(e.target.value);
                    setExternalSource("");
                    setExternalId("");
                  }}
                  onFocus={() => {
                    if (suggestions.length > 0) setShowDropdown(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape" && showDropdown) {
                      e.stopPropagation();
                      setShowDropdown(false);
                    }
                  }}
                  autoComplete="off"
                  required
                  className="w-full px-4 py-3 pr-10 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  placeholder="e.g. Interstellar"
                />
                {searching ? (
                  <Loader2
                    size={16}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-amber-500 animate-spin"
                  />
                ) : (
                  title && (
                    <button
                      type="button"
                      onClick={() => {
                        shouldSearchRef.current = false;
                        setTitle("");
                        setExternalSource("");
                        setExternalId("");
                        setSuggestions([]);
                        setShowDropdown(false);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                      aria-label="Clear title"
                    >
                      <X size={15} />
                    </button>
                  )
                )}
              </div>

              {showDropdown && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-[#121215]/95 border border-white/10 rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl max-h-72 overflow-y-auto divide-y divide-white/5">
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      className="w-full flex items-center gap-3 p-2.5 text-left hover:bg-amber-500/10 transition-colors cursor-pointer group"
                    >
                      <div className="w-9 h-13 rounded-md overflow-hidden bg-zinc-900 border border-white/10 shrink-0 flex items-center justify-center">
                        {item.poster_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.poster_url}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Film size={14} className="text-zinc-600" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-white group-hover:text-amber-400 truncate transition-colors">
                            {item.title}
                          </p>
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/5 text-zinc-400 border border-white/10 shrink-0">
                            {SOURCE_LABELS[item.source]}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                          {[item.release_year, item.genres]
                            .filter(Boolean)
                            .join(" • ") || "No extra details"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="min-w-0">
              <label
                htmlFor="status"
                className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 sm:mb-2"
              >
                <Eye size={14} className="text-amber-500 shrink-0" /> Status
              </label>
              <select
                id="status"
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border border-white/10 bg-[#141417] text-white text-xs sm:text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none appearance-none cursor-pointer truncate"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <span className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 sm:mb-2">
                <Heart size={14} className="text-rose-500 shrink-0" /> Favorite
              </span>
              <button
                type="button"
                onClick={() => setIsFavorite((prev) => !prev)}
                className={`w-full flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95 ${
                  isFavorite
                    ? "bg-rose-500/15 border-rose-500/50 text-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.18)]"
                    : "bg-[#141417] border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                <Heart
                  size={14}
                  className={`shrink-0 sm:w-[15px] sm:h-[15px] ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`}
                />
                <span className="truncate">
                  {isFavorite ? (
                    "Favorited"
                  ) : (
                    <>
                      <span className="sm:hidden">Favorite</span>
                      <span className="hidden sm:inline">Add to Favorites</span>
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
          <div>
            <label
              htmlFor="genres"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
            >
              <Tag size={14} className="text-amber-500" />
              Genres
            </label>
            <GenrePicker
              id="genres"
              name="genres"
              value={selectedGenres}
              onChange={setSelectedGenres}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="min-w-0">
              <label
                htmlFor="release_year"
                className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 sm:mb-2"
              >
                <Calendar size={14} className="text-amber-500 shrink-0" />
                <span className="truncate">Release Year</span>
              </label>
              <YearPicker
                id="release_year"
                name="release_year"
                value={releaseYear}
                onChange={setReleaseYear}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="user_rating"
                className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5 sm:mb-2"
              >
                <span className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <Star size={14} className="text-amber-500 shrink-0" />
                  <span className="truncate">My Rating</span>
                </span>
                <span className="hidden sm:inline text-[10px] font-medium normal-case tracking-normal text-zinc-500 shrink-0">
                  Auto → {mediaType === "movie" ? "Watched" : "Completed"}
                </span>
              </label>
              <RatingPicker
                id="user_rating"
                name="user_rating"
                value={userRating}
                onChange={handleRatingChange}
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
            <div className="relative">
              <input
                type="url"
                id="poster_url"
                name="poster_url"
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                className="w-full px-4 py-3 pr-10 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                placeholder="https://image.tmdb.org/t/p/w500/..."
              />
              {posterUrl && (
                <button
                  type="button"
                  onClick={() => setPosterUrl("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white rounded-md hover:bg-white/5 transition-colors cursor-pointer"
                  aria-label="Clear poster URL"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Status */}

          {/* Conditional fields based on media type */}
          {(mediaType === "series" || mediaType === "anime") && (
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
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
                  className="w-full px-3.5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  placeholder="1"
                />
              </div>
              <div>
                <label
                  htmlFor="last_watched_episode"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
                >
                  Watched Ep.
                </label>
                <input
                  type="number"
                  id="last_watched_episode"
                  name="last_watched_episode"
                  min={0}
                  value={episode}
                  onChange={(e) => handleEpisodeChange(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  placeholder="8"
                />
              </div>
              <div>
                <label
                  htmlFor="total_episodes"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
                >
                  Total Ep.
                </label>
                <input
                  type="number"
                  id="total_episodes"
                  name="total_episodes"
                  min={1}
                  value={totalEpisodes}
                  onChange={(e) => handleTotalEpisodesChange(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                  placeholder="10"
                />
              </div>
            </div>
          )}

          {mediaType === "manga" && (
            <div>
              <label
                htmlFor="last_read_chapter"
                className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2"
              >
                <span>Last Read Chapter</span>
                <span className="text-[10px] font-medium normal-case tracking-normal text-zinc-500">
                  Track your latest chapter
                </span>
              </label>
              <input
                type="number"
                id="last_read_chapter"
                name="last_read_chapter"
                min={0}
                value={chapter}
                onChange={(e) => handleChapterChange(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none"
                placeholder="e.g. 124"
              />
            </div>
          )}

          {/* Summary / Synopsis */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="summary"
                className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-400"
              >
                <AlignLeft size={14} className="text-amber-500" />
                Synopsis
              </label>
              {summary && (
                <button
                  type="button"
                  onClick={() => setSummary("")}
                  className="text-[10px] font-semibold text-zinc-500 hover:text-amber-400 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="summary"
              name="summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white text-sm placeholder-white/20 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all outline-none resize-y leading-relaxed"
              placeholder="Brief plot synopsis..."
            />
          </div>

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
                key={posterUrl}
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
      </fieldset>

      <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-black bg-amber-500 hover:bg-amber-400 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : initialData ? (
            "Update Archive"
          ) : (
            "Add to Vault"
          )}
        </button>
      </div>
    </form>
  );
}
