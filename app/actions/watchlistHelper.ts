import { supabase } from "@/utils/supabase/client";
import type { MediaType } from "@/types";

/**
 * Extract watch‑list related fields from a FormData instance.
 * Returns an object that matches the columns in `user_watchlist`.
 */
function extractWatchlistFields(formData: FormData) {
  const ratingStr = formData.get("user_rating") as string | null;
  const status = (formData.get("status") as string) ?? null;
  const seasonStr = formData.get("last_watched_season") as string | null;
  const episodeStr = formData.get("last_watched_episode") as string | null;
  const chapterStr = formData.get("last_read_chapter") as string | null;

  return {
    user_rating: ratingStr ? Number(ratingStr) : null,
    status,
    last_watched_season: seasonStr ? Number(seasonStr) : null,
    last_watched_episode: episodeStr ? Number(episodeStr) : null,
    last_read_chapter: chapterStr ? Number(chapterStr) : null,
  };
}

/**
 * Add a watch‑list entry for the current authenticated user.
 * Called after a new movie is inserted.
 */
export async function addWatchlistEntry(
  movieId: number,
  formData: FormData,
): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return; // no user → nothing to store

  const watchlistData = {
    user_id: userId,
    media_id: movieId,
    ...extractWatchlistFields(formData),
  };

  const { error } = await supabase
    .from("user_watchlist")
    .insert([watchlistData]);
  if (error) {
    console.error("Error adding watchlist entry:", error);
  }
}

/**
 * Update an existing watch‑list entry for the current user.
 * Called when a movie is edited.
 */
export async function updateWatchlistEntry(
  movieId: number,
  formData: FormData,
): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return;

  const updates = extractWatchlistFields(formData);

  const { error } = await supabase
    .from("user_watchlist")
    .update(updates)
    .eq("media_id", movieId)
    .eq("user_id", userId);

  if (error) {
    console.error("Error updating watchlist entry:", error);
  }
}
