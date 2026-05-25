export type MediaType = 'movie' | 'series' | 'anime' | 'manga';

export type Movie = {
  id: number;
  created_at: string;
  title: string | null;
  release_year: number | null;
  genre: string | null;
  poster_url: string | null;
  type: MediaType;

  // Watchlist & Progress attributes
  user_rating?: number | null;
  status?: string | null;
  last_watched_season?: number | null;
  last_watched_episode?: number | null;
  last_read_chapter?: number | null;
};
