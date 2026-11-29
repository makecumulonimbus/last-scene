export const FIXED_GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Science Fiction",
  "TV Movie",
  "Thriller",
  "War",
  "Western",
] as const;

export type FixedGenre = (typeof FIXED_GENRES)[number];

const GENRE_ALIAS_MAP: Record<string, FixedGenre[]> = {
  "sci-fi": ["Science Fiction"],
  "science fiction": ["Science Fiction"],
  "sci-fi & fantasy": ["Science Fiction", "Fantasy"],
  "action & adventure": ["Action", "Adventure"],
  "war & politics": ["War"],
  "historical": ["History"],
  "supernatural": ["Fantasy"],
  "suspense": ["Thriller"],
};

const LOWER_TO_CANONICAL = new Map<string, FixedGenre>(
  FIXED_GENRES.map((g) => [g.toLowerCase(), g]),
);

/**
 * Parse a comma-separated genre string (or array) and map known aliases
 * to the canonical FIXED_GENRES list, preserving unique values in order.
 */
export function normalizeGenres(input?: string | string[] | null): FixedGenre[] {
  if (!input) return [];

  const rawList = Array.isArray(input)
    ? input
    : input.split(",").map((g) => g.trim());

  const result = new Set<FixedGenre>();

  for (const raw of rawList) {
    if (!raw) continue;
    const key = raw.toLowerCase();

    const exact = LOWER_TO_CANONICAL.get(key);
    if (exact) {
      result.add(exact);
      continue;
    }

    const aliased = GENRE_ALIAS_MAP[key];
    if (aliased) {
      for (const g of aliased) result.add(g);
    }
  }

  return Array.from(result);
}
