export type MediaType = 'movie' | 'series' | 'anime' | 'manga';

export type Movie = {
  id: number;
  created_at: string;
  title: string | null;
  release_year: number | null;
  genre: string | null;
  poster_url: string | null;
  type: MediaType;
};
