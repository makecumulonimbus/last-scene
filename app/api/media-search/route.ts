import { NextRequest, NextResponse } from "next/server";
import type { MediaType } from "@/types";
import { normalizeGenres } from "@/utils/genres";

export type MediaSearchResult = {
  id: string;
  external_id: string;
  title: string;
  release_year: number | null;
  genres: string;
  poster_url: string;
  summary: string;
  total_episodes: number | null;
  source: "tmdb" | "anilist" | "jikan" | "itunes" | "tvmaze";
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

const TMDB_GENRE_MAP: Record<number, string> = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
};

async function searchTMDB(
  query: string,
  type: "movie" | "series",
): Promise<MediaSearchResult[]> {
  const apiKey =
    process.env.TMDB_READ_ACCESS_TOKEN || process.env.TMDB_API_KEY || "";
  if (!apiKey) return [];

  const endpoint = type === "series" ? "tv" : "movie";
  const url = new URL(`https://api.themoviedb.org/3/search/${endpoint}`);
  url.searchParams.set("query", query);
  url.searchParams.set("include_adult", "false");
  url.searchParams.set("page", "1");

  const headers: HeadersInit = { Accept: "application/json" };
  // Support both v4 Bearer Read Access Token (JWT) and v3 API Key
  if (apiKey.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${apiKey}`;
  } else {
    url.searchParams.set("api_key", apiKey);
  }

  const res = await fetch(url.toString(), { headers, cache: "no-store" });
  if (!res.ok) return [];

  const json = await res.json();
  const items = Array.isArray(json.results) ? json.results.slice(0, 6) : [];

  return items.map((item: Record<string, unknown>) => {
    const dateStr = (
      type === "series" ? item.first_air_date : item.release_date
    ) as string | undefined;
    const year = dateStr ? parseInt(dateStr.slice(0, 4), 10) : null;
    const genreIds = Array.isArray(item.genre_ids)
      ? (item.genre_ids as number[])
      : [];
    const genres = normalizeGenres(
      genreIds.map((id) => TMDB_GENRE_MAP[id]).filter(Boolean),
    ).join(", ");
    const posterPath = item.poster_path as string | null;

    return {
      id: `tmdb-${item.id}`,
      external_id: String(item.id),
      title: String((type === "series" ? item.name : item.title) || ""),
      release_year: Number.isNaN(year) ? null : year,
      genres,
      poster_url: posterPath ? `https://image.tmdb.org/t/p/w500${posterPath}` : "",
      summary: String(item.overview || "").trim(),
      total_episodes: null,
      source: "tmdb" as const,
    };
  });
}

async function searchITunesMovies(query: string): Promise<MediaSearchResult[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&entity=movie&limit=6`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return [];

  const json = await res.json();
  const items = Array.isArray(json.results) ? json.results : [];

  return items.map((item: Record<string, unknown>) => {
    const dateStr = item.releaseDate as string | undefined;
    const year = dateStr ? parseInt(dateStr.slice(0, 4), 10) : null;
    const artwork = String(item.artworkUrl100 || "").replace(
      "100x100bb",
      "600x600bb",
    );

    return {
      id: `itunes-${item.trackId}`,
      external_id: String(item.trackId),
      title: String(item.trackName || ""),
      release_year: Number.isNaN(year) ? null : year,
      genres: String(item.primaryGenreName || ""),
      poster_url: artwork,
      summary: String(
        item.longDescription || item.shortDescription || "",
      ).trim(),
      total_episodes: null,
      source: "itunes" as const,
    };
  });
}

async function searchTVMaze(query: string): Promise<MediaSearchResult[]> {
  const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return [];

  const items = await res.json();
  if (!Array.isArray(items)) return [];

  return items.slice(0, 6).map((entry: { show: Record<string, unknown> }) => {
    const show = entry.show || {};
    const premiered = show.premiered as string | undefined;
    const year = premiered ? parseInt(premiered.slice(0, 4), 10) : null;
    const genres = normalizeGenres(
      Array.isArray(show.genres) ? (show.genres as string[]) : [],
    ).join(", ");
    const image = show.image as { original?: string; medium?: string } | null;

    return {
      id: `tvmaze-${show.id}`,
      external_id: String(show.id),
      title: String(show.name || ""),
      release_year: Number.isNaN(year) ? null : year,
      genres,
      poster_url: image?.original || image?.medium || "",
      summary: show.summary ? stripHtml(String(show.summary)) : "",
      total_episodes: null,
      source: "tvmaze" as const,
    };
  });
}

async function searchAniList(
  query: string,
  type: "anime" | "manga",
): Promise<MediaSearchResult[]> {
  const graphqlQuery = `
    query ($search: String, $type: MediaType) {
      Page(perPage: 6) {
        media(search: $search, type: $type, isAdult: false, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
          id
          title {
            english
            romaji
          }
          startDate {
            year
          }
          genres
          episodes
          coverImage {
            large
          }
          description(asHtml: false)
        }
      }
    }
  `;

  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: graphqlQuery,
      variables: {
        search: query,
        type: type.toUpperCase(),
      },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) return [];

  const json = await res.json();
  const items = Array.isArray(json?.data?.Page?.media)
    ? json.data.Page.media
    : [];

  return items.map((item: Record<string, unknown>) => {
    const titleObj = item.title as { english?: string; romaji?: string } | null;
    const startDate = item.startDate as { year?: number | null } | null;
    const coverImage = item.coverImage as { large?: string } | null;
    const genres = normalizeGenres(
      Array.isArray(item.genres) ? (item.genres as string[]) : [],
    ).join(", ");

    return {
      id: `anilist-${item.id}`,
      external_id: String(item.id),
      title: String(titleObj?.english || titleObj?.romaji || ""),
      release_year: startDate?.year ?? null,
      genres,
      poster_url: coverImage?.large || "",
      summary: item.description ? stripHtml(String(item.description)) : "",
      total_episodes:
        type === "anime" && typeof item.episodes === "number"
          ? item.episodes
          : null,
      source: "anilist" as const,
    };
  });
}

async function searchJikan(
  query: string,
  type: "anime" | "manga",
): Promise<MediaSearchResult[]> {
  const url = `https://api.jikan.moe/v4/${type}?q=${encodeURIComponent(query)}&limit=6&sfw=true`;
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) return [];

  const json = await res.json();
  const items = Array.isArray(json.data) ? json.data : [];

  return items.map((item: Record<string, unknown>) => {
    const aired = item.aired as { prop?: { from?: { year?: number } } } | null;
    const published = item.published as {
      prop?: { from?: { year?: number } };
    } | null;
    const year =
      (item.year as number | null) ??
      aired?.prop?.from?.year ??
      published?.prop?.from?.year ??
      null;
    const genres = normalizeGenres(
      Array.isArray(item.genres)
        ? (item.genres as { name: string }[]).map((g) => g.name)
        : [],
    ).join(", ");
    const images = item.images as {
      jpg?: { large_image_url?: string; image_url?: string };
    } | null;

    return {
      id: `jikan-${item.mal_id}`,
      external_id: String(item.mal_id),
      title: String(item.title_english || item.title || ""),
      release_year: year,
      genres,
      poster_url: images?.jpg?.large_image_url || images?.jpg?.image_url || "",
      summary: String(item.synopsis || "").trim(),
      total_episodes:
        type === "anime" && typeof item.episodes === "number"
          ? item.episodes
          : null,
      source: "jikan" as const,
    };
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  const type = (searchParams.get("type") || "movie") as MediaType;

  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    let results: MediaSearchResult[] = [];

    if (type === "anime" || type === "manga") {
      try {
        results = await searchAniList(query, type);
      } catch {
        results = [];
      }
      if (results.length === 0) {
        try {
          results = await searchJikan(query, type);
        } catch {
          results = [];
        }
      }
    } else {
      const hasTmdbKey = Boolean(
        process.env.TMDB_READ_ACCESS_TOKEN || process.env.TMDB_API_KEY,
      );
      if (hasTmdbKey) {
        results = await searchTMDB(query, type);
      }
      // Zero-key fallback so Movie & Series autocomplete works out of the box
      if (results.length === 0) {
        results =
          type === "series"
            ? await searchTVMaze(query)
            : await searchITunesMovies(query);
      }
    }

    return NextResponse.json({ results });
  } catch (error) {
    console.error("Media search API error:", error);
    return NextResponse.json({ results: [] }, { status: 200 });
  }
}
