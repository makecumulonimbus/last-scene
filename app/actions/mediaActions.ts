"use server";

import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/utils/supabase/server";
import { MediaType } from "@/types";
import {
  addWatchlistEntry,
  updateWatchlistEntry,
} from "@/app/actions/watchlistHelper";

/**
 * Verify the authenticated user from server cookies.
 * Returns user object if authenticated, throws error otherwise.
 */
const getAuthenticatedUser = async (
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
) => {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    if (authError.message?.includes("Auth session missing")) {
      throw new Error("Authentication session missing. Please sign in again.");
    }
    throw new Error(`Authentication error: ${authError.message}`);
  }

  if (!user) {
    throw new Error("User not authenticated. Please sign in.");
  }

  return user;
};

/**
 * Fetch all rows from a Supabase query beyond the default 1,000-row PostgREST cap.
 */
async function fetchAllRows<T = Record<string, unknown>>(
  buildQuery: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  pageSize: number = 1000,
): Promise<{ data: T[]; error: { message: string } | null }> {
  const all: T[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await buildQuery(from, from + pageSize - 1);
    if (error) {
      return { data: all, error };
    }
    const rows = data || [];
    all.push(...rows);
    if (rows.length < pageSize) {
      break;
    }
    from += pageSize;
  }

  return { data: all, error: null };
}

function parseSeasonFromForm(formData: FormData): number | null {
  const raw = (formData.get("last_watched_season") as string | null)?.trim();
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

async function findDuplicateMediaError({
  supabase,
  userId,
  mediaType,
  title,
  externalSource,
  externalId,
  season,
  excludeId,
}: {
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  userId: string;
  mediaType: MediaType;
  title: string;
  externalSource: string | null;
  externalId: string | null;
  season: number | null;
  excludeId?: number;
}): Promise<string | null> {
  const isSeasonalType = mediaType === "series" || mediaType === "anime";
  const matchedMap = new Map<number, string>();

  if (externalSource && externalId) {
    let extQuery = supabase
      .from("media")
      .select("id, title")
      .eq("user_id", userId)
      .eq("media_type", mediaType)
      .eq("external_source", externalSource)
      .eq("external_id", externalId);
    if (excludeId !== undefined) {
      extQuery = extQuery.neq("id", excludeId);
    }
    const { data: extMatches, error: extErr } = await extQuery;
    if (!extErr && extMatches) {
      for (const row of extMatches) {
        matchedMap.set(row.id, row.title || title);
      }
    }
  }

  const escapedTitle = title.replace(/[%_]/g, "\\$&");
  let titleQuery = supabase
    .from("media")
    .select("id, title")
    .eq("user_id", userId)
    .eq("media_type", mediaType)
    .ilike("title", escapedTitle);
  if (excludeId !== undefined) {
    titleQuery = titleQuery.neq("id", excludeId);
  }
  const { data: titleMatches } = await titleQuery;
  if (titleMatches) {
    for (const row of titleMatches) {
      if (!matchedMap.has(row.id)) {
        matchedMap.set(row.id, row.title || title);
      }
    }
  }

  if (matchedMap.size === 0) return null;

  const firstTitle = matchedMap.values().next().value || title;
  if (!isSeasonalType) {
    return `"${firstTitle}" already exists in your ${mediaType} collection.`;
  }

  const matchedIds = Array.from(matchedMap.keys());
  const { data: watchlistRows } = await supabase
    .from("user_watchlist")
    .select("media_id, last_watched_season")
    .eq("user_id", userId)
    .in("media_id", matchedIds);

  const seasonByMediaId = new Map<number, number | null>();
  for (const row of watchlistRows || []) {
    seasonByMediaId.set(row.media_id, row.last_watched_season ?? null);
  }

  for (const [matchedId, matchedTitle] of matchedMap.entries()) {
    const existingSeason = seasonByMediaId.get(matchedId) ?? null;
    if (existingSeason === season) {
      if (season !== null) {
        return `"${matchedTitle}" (Season ${season}) already exists in your ${mediaType} collection.`;
      }
      return `"${matchedTitle}" already exists in your ${mediaType} collection. Set a Season number to add another season.`;
    }
  }

  return null;
}

export async function addMovie(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const genres =
    ((formData.get("genres") ?? formData.get("genre")) as string)?.trim() ||
    null;
  const poster_url = (formData.get("poster_url") as string)?.trim() || null;
  const summary = (formData.get("summary") as string)?.trim() || null;
  const external_source =
    (formData.get("external_source") as string)?.trim() || null;
  const external_id = (formData.get("external_id") as string)?.trim() || null;
  const yearStr = (formData.get("release_year") as string)?.trim();
  const release_year = yearStr ? parseInt(yearStr, 10) : null;
  const media_type =
    ((formData.get("media_type") ?? formData.get("type")) as MediaType) ||
    "movie";

  if (!title) {
    return { error: "Title is required" };
  }

  const supabase = await createSupabaseServerClient();

  let user;
  try {
    user = await getAuthenticatedUser(supabase);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Authentication failed";
    return { error: message };
  }

  const season = parseSeasonFromForm(formData);
  const duplicateError = await findDuplicateMediaError({
    supabase,
    userId: user.id,
    mediaType: media_type,
    title,
    externalSource: external_source,
    externalId: external_id,
    season,
  });
  if (duplicateError) {
    return { error: duplicateError };
  }

  const insertPayload = {
    title,
    genres,
    poster_url,
    summary,
    external_source,
    external_id,
    release_year,
    media_type,
    user_id: user.id,
  };

  let { data, error } = await supabase
    .from("media")
    .insert([insertPayload])
    .select("id");

  // If DB enforces unique (external_source, external_id), scope by season for series/anime
  if (
    error?.code === "23505" &&
    external_id &&
    season !== null &&
    (media_type === "series" || media_type === "anime")
  ) {
    ({ data, error } = await supabase
      .from("media")
      .insert([{ ...insertPayload, external_id: `${external_id}:s${season}` }])
      .select("id"));
  }

  // Graceful fallback if external_source / external_id columns have not been added yet
  if (
    error?.message?.includes("external_source") ||
    error?.message?.includes("external_id")
  ) {
    const {
      external_source: _src,
      external_id: _extId,
      ...fallbackPayload
    } = insertPayload;
    void _src;
    void _extId;
    ({ data, error } = await supabase
      .from("media")
      .insert([fallbackPayload])
      .select("id"));
  }

  if (error) {
    console.error("Error adding movie:", error);
    return { error: error.message };
  }

  const movieId = data && data.length ? data[0].id : null;
  if (movieId) {
    const watchlistResult = await addWatchlistEntry(movieId, formData, user.id);
    if (watchlistResult.error) {
      console.error("Watchlist insert warning:", watchlistResult.error);
    }
  }

  revalidatePath("/");
  revalidatePath(`/collection/${media_type}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateMovie(id: number, formData: FormData) {
  const title = (formData.get("title") as string)?.trim();
  const genres =
    ((formData.get("genres") ?? formData.get("genre")) as string)?.trim() ||
    null;
  const poster_url = (formData.get("poster_url") as string)?.trim() || null;
  const summary = (formData.get("summary") as string)?.trim() || null;
  const external_source =
    (formData.get("external_source") as string)?.trim() || null;
  const external_id = (formData.get("external_id") as string)?.trim() || null;
  const yearStr = (formData.get("release_year") as string)?.trim();
  const release_year = yearStr ? parseInt(yearStr, 10) : null;
  const media_type =
    ((formData.get("media_type") ?? formData.get("type")) as MediaType) ||
    "movie";

  if (!title) {
    return { error: "Title is required" };
  }

  const supabase = await createSupabaseServerClient();

  let user;
  try {
    user = await getAuthenticatedUser(supabase);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Authentication failed";
    return { error: message };
  }

  const season = parseSeasonFromForm(formData);
  const duplicateError = await findDuplicateMediaError({
    supabase,
    userId: user.id,
    mediaType: media_type,
    title,
    externalSource: external_source,
    externalId: external_id,
    season,
    excludeId: id,
  });
  if (duplicateError) {
    return { error: duplicateError };
  }

  const updatePayload = {
    title,
    genres,
    poster_url,
    summary,
    external_source,
    external_id,
    release_year,
    media_type,
  };

  let { data, error } = await supabase
    .from("media")
    .update(updatePayload)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (
    error?.code === "23505" &&
    external_id &&
    season !== null &&
    (media_type === "series" || media_type === "anime")
  ) {
    ({ data, error } = await supabase
      .from("media")
      .update({ ...updatePayload, external_id: `${external_id}:s${season}` })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id"));
  }

  if (
    error?.message?.includes("external_source") ||
    error?.message?.includes("external_id")
  ) {
    const {
      external_source: _src,
      external_id: _extId,
      ...fallbackPayload
    } = updatePayload;
    void _src;
    void _extId;
    ({ data, error } = await supabase
      .from("media")
      .update(fallbackPayload)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id"));
  }

  if (error) {
    console.error("Error updating movie:", error);
    return { error: error.message };
  }

  if (!data || data.length === 0) {
    return {
      error:
        "Unable to update item. You may not have permission or the item was not found.",
    };
  }

  const watchlistResult = await updateWatchlistEntry(id, formData, user.id);
  if (watchlistResult.error) {
    console.error("Watchlist update warning:", watchlistResult.error);
  }

  revalidatePath("/");
  revalidatePath(`/collection/${media_type}`);
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteMovie(id: number) {
  const supabase = await createSupabaseServerClient();

  let user;
  try {
    user = await getAuthenticatedUser(supabase);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Authentication failed";
    return { error: message };
  }

  // Fetch media_type first so we can revalidate the correct collection path
  const { data: movie } = await supabase
    .from("media")
    .select("media_type")
    .eq("id", id)
    .single();

  // Remove related watchlist entry for this user first (in case FK cascade is not set)
  const { error: watchlistError } = await supabase
    .from("user_watchlist")
    .delete()
    .eq("media_id", id)
    .eq("user_id", user.id);

  if (watchlistError) {
    console.error("Error deleting watchlist entry:", watchlistError);
  }

  // Delete media only if owned by user
  const { data: deleted, error } = await supabase
    .from("media")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Error deleting movie:", error);
    return { error: error.message };
  }

  if (!deleted || deleted.length === 0) {
    return {
      error:
        "Unable to delete item. You may not have permission or the item was not found.",
    };
  }

  revalidatePath("/");
  if (movie?.media_type) {
    revalidatePath(`/collection/${movie.media_type}`);
  }
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getLatestCollections(limit: number = 6) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: [], error: null };
  }

  const { data, error } = await supabase
    .from("media")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching latest collections:", error);
    return { data: null, error };
  }

  return { data, error: null };
}

export async function getFilteredCollection(params: {
  type: MediaType;
  search?: string;
  genre?: string;
  status?: string;
  year?: string;
  favorite?: string;
  page?: number;
  limit?: number;
  userId?: string;
}) {
  const {
    type,
    search = "",
    genre = "",
    status = "",
    year = "",
    favorite = "",
    page = 1,
    limit = 12,
    userId: providedUserId,
  } = params;
  const fromOffset = (page - 1) * limit;
  const toOffset = fromOffset + limit - 1;

  const supabase = await createSupabaseServerClient();

  let userId = providedUserId;
  if (!userId) {
    // Require authenticated user to view private vault
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id;
  }

  if (!userId) {
    return { data: [], count: 0, totalPages: 0, error: null };
  }

  const filterFavoriteOnly = favorite === "true";
  let watchlistMediaIds: number[] | null = null;
  if (status || filterFavoriteOnly) {
    const { data: wlRows, error: wlError } = await fetchAllRows<{
      media_id: number;
    }>((from, to) => {
      let wlQuery = supabase
        .from("user_watchlist")
        .select("media_id")
        .eq("user_id", userId);

      if (status) {
        if (status === "unwatched") {
          wlQuery = wlQuery.in("status", ["unwatched", "plan_to_watch"]);
        } else if (status === "completed") {
          wlQuery = wlQuery.in("status", ["completed", "complete"]);
        } else {
          wlQuery = wlQuery.eq("status", status);
        }
      }
      if (filterFavoriteOnly) {
        wlQuery = wlQuery.eq("is_favorite", true);
      }

      return wlQuery.range(from, to);
    });

    if (wlError) {
      console.error("Error filtering by watchlist:", wlError);
    } else {
      watchlistMediaIds = wlRows.map((row) => row.media_id);
      if (watchlistMediaIds.length === 0) {
        return { data: [], count: 0, totalPages: 0, error: null };
      }
    }
  }

  let query = supabase
    .from("media")
    .select("*", { count: "exact" })
    .eq("user_id", userId)
    .eq("media_type", type);

  // Substring search (matches anywhere in title, supports multi-word partial search)
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const tokens = trimmedSearch.split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      query = query.ilike("title", `%${token}%`);
    }
  }

  // Genre substring filter
  const trimmedGenre = genre.trim();
  if (trimmedGenre) {
    query = query.ilike("genres", `%${trimmedGenre}%`);
  }

  // Release year filter
  const parsedYear = parseInt(year.trim(), 10);
  if (!Number.isNaN(parsedYear)) {
    query = query.eq("release_year", parsedYear);
  }

  // Status / Favorite filter (via user_watchlist)
  if (watchlistMediaIds) {
    query = query.in("id", watchlistMediaIds);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(fromOffset, toOffset);

  if (error) {
    console.error("Error fetching filtered collection:", error);
    return { data: null, totalPages: 0, count: 0, error };
  }

  // Merge user_watchlist entries if user is authenticated
  const watchlistByMediaId = new Map<number, Record<string, unknown>>();
  if (userId && data && data.length > 0) {
    const mediaIds = data.map((item) => item.id);
    const { data: watchlistRows, error: watchlistError } = await supabase
      .from("user_watchlist")
      .select("*")
      .eq("user_id", userId)
      .in("media_id", mediaIds);

    if (watchlistError) {
      console.error("Error fetching user_watchlist:", watchlistError);
    } else if (watchlistRows) {
      for (const row of watchlistRows) {
        watchlistByMediaId.set(row.media_id, row);
      }
    }
  }

  const flattenedData = (data || []).map((item) => {
    const watch = watchlistByMediaId.get(item.id) || null;
    return {
      ...item,
      ...(watch
        ? {
            user_rating: (watch.user_rating as number | null) ?? null,
            status: (watch.status as string | null) ?? null,
            is_favorite: Boolean(watch.is_favorite),
            last_watched_season:
              (watch.last_watched_season as number | null) ?? null,
            last_watched_episode:
              (watch.last_watched_episode as number | null) ?? null,
            total_episodes: (watch.total_episodes as number | null) ?? null,
            last_read_chapter:
              (watch.last_read_chapter as number | null) ?? null,
          }
        : {}),
      in_watchlist: !!watch,
      watchlist_entry: watch,
    };
  });

  const totalPages = count ? Math.ceil(count / limit) : 0;

  return {
    data: flattenedData,
    count: count || 0,
    totalPages,
    error: null,
  };
}

export async function getUniqueGenres(type: MediaType) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("media")
    .select("genres")
    .eq("user_id", user.id)
    .eq("media_type", type);

  if (error) {
    console.error("Error fetching genres:", error);
    return [];
  }

  const genreSet = new Set<string>();
  data.forEach((item) => {
    if (item.genres) {
      item.genres.split(",").forEach((g: string) => {
        const cleaned = g.trim();
        if (cleaned) genreSet.add(cleaned);
      });
    }
  });

  return Array.from(genreSet).sort();
}

export async function getUniqueYears(type: MediaType): Promise<number[]> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("media")
    .select("release_year")
    .eq("user_id", user.id)
    .eq("media_type", type)
    .not("release_year", "is", null);

  if (error) {
    console.error("Error fetching years:", error);
    return [];
  }

  const yearSet = new Set<number>();
  for (const item of data || []) {
    if (typeof item.release_year === "number") {
      yearSet.add(item.release_year);
    }
  }

  return Array.from(yearSet).sort((a, b) => b - a);
}

export async function getHomeUpNext(limit: number = 5, providedUserId?: string) {
  const supabase = await createSupabaseServerClient();

  let userId = providedUserId;
  if (!userId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id;
  }

  if (!userId) {
    return [];
  }

  const [{ data: mediaRows, error: mediaError }, { data: watchlistRows }] =
    await Promise.all([
      fetchAllRows((from, to) =>
        supabase
          .from("media")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .range(from, to),
      ),
      fetchAllRows((from, to) =>
        supabase
          .from("user_watchlist")
          .select("*")
          .eq("user_id", userId)
          .range(from, to),
      ),
    ]);

  if (mediaError || !mediaRows) {
    console.error("Error fetching home up-next:", mediaError);
    return [];
  }

  const watchMap = new Map<number, Record<string, unknown>>();
  for (const row of watchlistRows || []) {
    watchMap.set(row.media_id, row);
  }

  // Group eligible items (watching + unwatched) by media_type
  const order: MediaType[] = ["series", "anime", "movie", "manga"];
  const buckets: Record<MediaType, Array<Record<string, unknown>>> = {
    series: [],
    anime: [],
    movie: [],
    manga: [],
  };

  for (const item of mediaRows) {
    const watch = watchMap.get(item.id) || null;
    const rawStatus = String(watch?.status || "unwatched").toLowerCase();
    if (rawStatus === "completed" || rawStatus === "complete") {
      continue;
    }

    const mType = item.media_type as MediaType;
    if (!(mType in buckets)) continue;

    buckets[mType].push({
      ...item,
      user_rating: (watch?.user_rating as number | null) ?? null,
      status: (watch?.status as string | null) ?? "unwatched",
      is_favorite: Boolean(watch?.is_favorite),
      last_watched_season:
        (watch?.last_watched_season as number | null) ?? null,
      last_watched_episode:
        (watch?.last_watched_episode as number | null) ?? null,
      total_episodes: (watch?.total_episodes as number | null) ?? null,
      last_read_chapter: (watch?.last_read_chapter as number | null) ?? null,
      _isWatching: rawStatus === "watching" ? 1 : 0,
    });
  }

  // Within each category: watching (in-progress) first, then latest created_at
  for (const type of order) {
    buckets[type].sort((a, b) => {
      const watchDiff = (b._isWatching as number) - (a._isWatching as number);
      if (watchDiff !== 0) return watchDiff;
      return String(b.created_at || "").localeCompare(
        String(a.created_at || ""),
      );
    });
  }

  // Deterministic round-robin across categories to balance evenly
  const picked: Array<Record<string, unknown>> = [];
  let madeProgress = true;
  while (picked.length < limit && madeProgress) {
    madeProgress = false;
    for (const type of order) {
      if (picked.length >= limit) break;
      const nextItem = buckets[type].shift();
      if (nextItem) {
        const { _isWatching: _ignored, ...cleanItem } = nextItem;
        void _ignored;
        picked.push(cleanItem);
        madeProgress = true;
      }
    }
  }

  // Final display order: watching (in-progress) first, then latest created_at
  picked.sort((a, b) => {
    const aWatching = String(a.status || "").toLowerCase() === "watching" ? 1 : 0;
    const bWatching = String(b.status || "").toLowerCase() === "watching" ? 1 : 0;
    if (bWatching !== aWatching) return bWatching - aWatching;
    return String(b.created_at || "").localeCompare(String(a.created_at || ""));
  });

  return picked;
}

export type DashboardStats = {
  total: number;
  completed: number;
  watching: number;
  unwatched: number;
  favorites: number;
  ratedCount: number;
  avgRating: number | null;
  completionRate: number;
  byType: { type: MediaType; count: number }[];
  topGenres: { genre: string; count: number }[];
  ratingBuckets: { label: string; count: number }[];
  monthlyActivity: { label: string; count: number }[];
  inProgressItems: {
    id: number;
    title: string;
    media_type: MediaType;
    poster_url: string | null;
    last_watched_season: number | null;
    last_watched_episode: number | null;
    total_episodes: number | null;
    last_read_chapter: number | null;
  }[];
  favoriteItems: {
    id: number;
    title: string;
    media_type: MediaType;
    poster_url: string | null;
    user_rating: number | null;
    release_year: number | null;
  }[];
};

export async function getDashboardStats(providedUserId?: string): Promise<{
  data: DashboardStats | null;
  authenticated: boolean;
}> {
  const supabase = await createSupabaseServerClient();

  let userId = providedUserId;
  if (!userId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id;
  }

  if (!userId) {
    return { data: null, authenticated: false };
  }

  const [{ data: mediaRows }, { data: watchlistRows }] = await Promise.all([
    fetchAllRows<{
      id: number;
      title: string | null;
      media_type: string;
      release_year: number | null;
      genres: string | null;
      poster_url: string | null;
      created_at: string | null;
    }>((from, to) =>
      supabase
        .from("media")
        .select(
          "id, title, media_type, release_year, genres, poster_url, created_at",
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(from, to),
    ),
    fetchAllRows((from, to) =>
      supabase
        .from("user_watchlist")
        .select("*")
        .eq("user_id", userId)
        .range(from, to),
    ),
  ]);

  const media = mediaRows || [];
  const watchMap = new Map<number, Record<string, unknown>>();
  for (const row of watchlistRows || []) {
    watchMap.set(row.media_id, row);
  }

  const typeCounts: Record<MediaType, number> = {
    movie: 0,
    series: 0,
    anime: 0,
    manga: 0,
  };

  let completed = 0;
  let watching = 0;
  let unwatched = 0;
  let favorites = 0;
  let ratingSum = 0;
  let ratedCount = 0;

  const genreCounts = new Map<string, number>();
  const ratingBins = [0, 0, 0, 0, 0]; // 0-2, 2.5-4, 4.5-6, 6.5-8, 8.5-10

  // Last 6 months buckets
  const now = new Date();
  const monthBuckets: { key: string; label: string; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("en-US", { month: "short" });
    monthBuckets.push({ key, label, count: 0 });
  }
  const monthMap = new Map(monthBuckets.map((m) => [m.key, m]));

  const inProgressItems: DashboardStats["inProgressItems"] = [];
  const favoriteItems: DashboardStats["favoriteItems"] = [];

  for (const item of media) {
    const mType = item.media_type as MediaType;
    if (mType in typeCounts) {
      typeCounts[mType]++;
    }

    const watch = watchMap.get(item.id);
    const rawStatus = String(watch?.status || "unwatched").toLowerCase();
    if (rawStatus === "completed" || rawStatus === "complete") {
      completed++;
    } else if (rawStatus === "watching") {
      watching++;
      if (inProgressItems.length < 6) {
        inProgressItems.push({
          id: item.id,
          title: item.title || "Untitled",
          media_type: mType,
          poster_url: item.poster_url || null,
          last_watched_season:
            (watch?.last_watched_season as number | null) ?? null,
          last_watched_episode:
            (watch?.last_watched_episode as number | null) ?? null,
          total_episodes: (watch?.total_episodes as number | null) ?? null,
          last_read_chapter:
            (watch?.last_read_chapter as number | null) ?? null,
        });
      }
    } else {
      unwatched++;
    }

    const rating =
      typeof watch?.user_rating === "number" ? watch.user_rating : null;
    if (rating !== null && rating > 0) {
      ratingSum += rating;
      ratedCount++;
      if (rating <= 2) ratingBins[0]++;
      else if (rating <= 4) ratingBins[1]++;
      else if (rating <= 6) ratingBins[2]++;
      else if (rating <= 8) ratingBins[3]++;
      else ratingBins[4]++;
    }

    if (watch?.is_favorite) {
      favorites++;
      if (favoriteItems.length < 6) {
        favoriteItems.push({
          id: item.id,
          title: item.title || "Untitled",
          media_type: mType,
          poster_url: item.poster_url || null,
          user_rating: rating,
          release_year: item.release_year ?? null,
        });
      }
    }

    if (item.genres) {
      for (const g of String(item.genres).split(",")) {
        const cleaned = g.trim();
        if (cleaned) {
          genreCounts.set(cleaned, (genreCounts.get(cleaned) || 0) + 1);
        }
      }
    }

    if (item.created_at) {
      const d = new Date(item.created_at);
      if (!Number.isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const bucket = monthMap.get(key);
        if (bucket) bucket.count++;
      }
    }
  }

  const total = media.length;
  const topGenres = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([genre, count]) => ({ genre, count }));

  return {
    authenticated: true,
    data: {
      total,
      completed,
      watching,
      unwatched,
      favorites,
      ratedCount,
      avgRating: ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(1)) : null,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      byType: [
        { type: "movie", count: typeCounts.movie },
        { type: "series", count: typeCounts.series },
        { type: "anime", count: typeCounts.anime },
        { type: "manga", count: typeCounts.manga },
      ],
      topGenres,
      ratingBuckets: [
        { label: "1–2", count: ratingBins[0] },
        { label: "3–4", count: ratingBins[1] },
        { label: "5–6", count: ratingBins[2] },
        { label: "7–8", count: ratingBins[3] },
        { label: "9–10", count: ratingBins[4] },
      ],
      monthlyActivity: monthBuckets.map(({ label, count }) => ({
        label,
        count,
      })),
      inProgressItems,
      favoriteItems,
    },
  };
}
