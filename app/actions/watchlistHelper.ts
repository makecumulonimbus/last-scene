import { createSupabaseServerClient } from "@/utils/supabase/server";

/**
 * Extract watch-list related fields from a FormData instance.
 * Returns an object that matches the columns in `user_watchlist`.
 */
function extractWatchlistFields(formData: FormData) {
  const ratingStr = (formData.get("user_rating") as string | null)?.trim();
  const statusStr = (formData.get("status") as string | null)?.trim();
  const seasonStr = (
    formData.get("last_watched_season") as string | null
  )?.trim();
  const episodeStr = (
    formData.get("last_watched_episode") as string | null
  )?.trim();
  const totalEpisodesStr = (
    formData.get("total_episodes") as string | null
  )?.trim();
  const chapterStr = (
    formData.get("last_read_chapter") as string | null
  )?.trim();
  const isFavorite = formData.get("is_favorite") === "true";

  return {
    user_rating: ratingStr ? Number(ratingStr) : null,
    status: statusStr || null,
    is_favorite: isFavorite,
    last_watched_season: seasonStr ? Number(seasonStr) : null,
    last_watched_episode: episodeStr ? Number(episodeStr) : null,
    total_episodes: totalEpisodesStr ? Number(totalEpisodesStr) : null,
    last_read_chapter: chapterStr ? Number(chapterStr) : null,
  };
}

function hasAnyWatchlistField(
  fields: ReturnType<typeof extractWatchlistFields>,
) {
  return (
    fields.user_rating !== null ||
    fields.status !== null ||
    fields.is_favorite ||
    fields.last_watched_season !== null ||
    fields.last_watched_episode !== null ||
    fields.total_episodes !== null ||
    fields.last_read_chapter !== null
  );
}

function stripMissingOptionalColumns<T extends Record<string, unknown>>(
  payload: T,
  errorMessage?: string,
): Partial<T> | null {
  if (!errorMessage) return null;
  const copy: Record<string, unknown> = { ...payload };
  let removed = false;
  if (errorMessage.includes("total_episodes")) {
    delete copy.total_episodes;
    removed = true;
  }
  if (errorMessage.includes("is_favorite")) {
    delete copy.is_favorite;
    removed = true;
  }
  return removed ? (copy as Partial<T>) : null;
}

/**
 * Add a watch-list entry for the current authenticated user.
 * Called after a new movie is inserted.
 */
export async function addWatchlistEntry(
  movieId: number,
  formData: FormData,
  providedUserId?: string,
): Promise<{ error?: string }> {
  const supabase = await createSupabaseServerClient();

  let userId = providedUserId;
  if (!userId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id;
  }
  if (!userId) return {};

  const fields = extractWatchlistFields(formData);
  if (!hasAnyWatchlistField(fields)) return {};

  const watchlistData = {
    user_id: userId,
    media_id: movieId,
    ...fields,
  };

  let { error } = await supabase.from("user_watchlist").insert([watchlistData]);

  // Graceful fallback if optional columns have not been added to DB yet
  const fallbackData = stripMissingOptionalColumns(
    watchlistData,
    error?.message,
  );
  if (fallbackData) {
    ({ error } = await supabase.from("user_watchlist").insert([fallbackData]));
  }

  if (error) {
    console.error("Error adding watchlist entry:", error);
    return { error: error.message };
  }

  return {};
}

/**
 * Update (or create if missing) a watch-list entry for the current user.
 * Called when a movie is edited.
 */
export async function updateWatchlistEntry(
  movieId: number,
  formData: FormData,
  providedUserId?: string,
): Promise<{ error?: string }> {
  const supabase = await createSupabaseServerClient();

  let userId = providedUserId;
  if (!userId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id;
  }
  if (!userId) return {};

  const updates = extractWatchlistFields(formData);

  const { data: existing, error: fetchError } = await supabase
    .from("user_watchlist")
    .select("media_id")
    .eq("media_id", movieId)
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) {
    console.error("Error checking watchlist entry:", fetchError);
    return { error: fetchError.message };
  }

  if (existing) {
    let { error } = await supabase
      .from("user_watchlist")
      .update(updates)
      .eq("media_id", movieId)
      .eq("user_id", userId);

    const fallbackUpdates = stripMissingOptionalColumns(
      updates,
      error?.message,
    );
    if (fallbackUpdates) {
      ({ error } = await supabase
        .from("user_watchlist")
        .update(fallbackUpdates)
        .eq("media_id", movieId)
        .eq("user_id", userId));
    }

    if (error) {
      console.error("Error updating watchlist entry:", error);
      return { error: error.message };
    }
  } else if (hasAnyWatchlistField(updates)) {
    const insertRow = {
      user_id: userId,
      media_id: movieId,
      ...updates,
    };

    let { error } = await supabase.from("user_watchlist").insert([insertRow]);

    const fallbackRow = stripMissingOptionalColumns(insertRow, error?.message);
    if (fallbackRow) {
      ({ error } = await supabase.from("user_watchlist").insert([fallbackRow]));
    }

    if (error) {
      console.error("Error inserting watchlist entry:", error);
      return { error: error.message };
    }
  }

  return {};
}
