export type MediaType = "movie" | "series" | "anime" | "manga";

export type Movie = {
  id: number;
  created_at: string;
  updated_at?: string | null;
  title: string | null;
  release_year: number | null;
  genres: string | null;
  poster_url: string | null;
  media_type: MediaType;
  summary?: string | null;
  external_source?: string | null;
  external_id?: string | null;
  user_id?: string | null;

  // Watchlist & Progress attributes
  user_rating?: number | null;
  status?: string | null;
  is_favorite?: boolean | null;
  last_watched_season?: number | null;
  last_watched_episode?: number | null;
  total_episodes?: number | null;
  last_read_chapter?: number | null;
};
