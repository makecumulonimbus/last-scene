"use server";

import { revalidatePath } from "next/cache";

import { supabase } from "@/utils/supabase/client";
import { MediaType } from "@/types";
import {
  addWatchlistEntry,
  updateWatchlistEntry,
} from "@/app/actions/watchlistHelper";

export async function addMovie(formData: FormData) {
  const title = formData.get("title") as string;
  const genres = formData.get("genres") as string;
  const poster_url = formData.get("poster_url") as string;
  const yearStr = formData.get("release_year") as string;
  const release_year = yearStr ? parseInt(yearStr, 10) : null;
  const media_type = (formData.get("type") as MediaType) || "movie";

  // Watchlist fields are now stored in user_watchlist, not in movie table.

  if (!title) {
    return { error: "Title is required" };
  }

  // Get current authenticated user for RLS
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  console.log("user →", user);
  console.log("authError →", authError);
  if (authError) {
    const msg = authError.message?.includes("Auth session missing")
      ? "Auth session missing!"
      : authError.message;
    console.error("Auth error fetching user:", authError);
    return { error: msg };
  }
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { data, error } = await supabase
    .from("media")
    .insert([
      { title, genres, poster_url, release_year, media_type, user_id: user.id },
    ])
    .select("id");

  if (error) {
    console.error("Error adding movie:", error);
    return { error: error.message };
  }

  // Insert watchlist entry for the current user if possible
  const movieId = data && data.length ? data[0].id : null;
  if (movieId) {
    await addWatchlistEntry(movieId, formData);
  }

  revalidatePath("/");
  revalidatePath(`/collection/${media_type}`);
  return { success: true };
}

export async function updateMovie(id: number, formData: FormData) {
  const title = formData.get("title") as string;
  const genre = formData.get("genre") as string;
  const poster_url = formData.get("poster_url") as string;
  const yearStr = formData.get("release_year") as string;
  const release_year = yearStr ? parseInt(yearStr, 10) : null;
  const type = (formData.get("type") as MediaType) || "movie";

  if (!title) {
    return { error: "Title is required" };
  }

  // Get current authenticated user for RLS
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    console.error("Auth error fetching user:", authError);
    return { error: authError.message };
  }
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { error } = await supabase
    .from("media")
    .update({ title, genre, poster_url, release_year, type })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error updating movie:", error);
    return { error: error.message };
  }

  // Update watchlist entry for the current user
  await updateWatchlistEntry(id, formData);

  if (error) {
    console.error("Error updating movie:", error);
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath(`/collection/${type}`);
  return { success: true };
}

export async function deleteMovie(id: number) {
  // Fetch movie type first so we can revalidate the correct path
  const { data: movie } = await supabase
    .from("media")
    .select("type")
    .eq("id", id)
    .single();

  console.log("movie →", movie);

  // Get current authenticated user for RLS
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    console.error("Auth error fetching user:", authError);
    return { error: authError.message };
  }
  if (!user) {
    return { error: "User not authenticated" };
  }

  // Delete only if owned by user
  const { error } = await supabase
    .from("media")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  console.log("delete error →", error?.message);
  if (error) {
    console.error("Error deleting movie:", error);
    return { error: error.message };
  }

  revalidatePath("/");
  if (movie?.type) {
    revalidatePath(`/collection/${movie.type}`);
  }
  return { success: true };
}

export async function getLatestCollections(limit: number = 6) {
  const { data, error } = await supabase
    .from("media")
    .select("*")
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
  page?: number;
  limit?: number;
}) {
  const { type, search = "", genre = "", page = 1, limit = 12 } = params;
  const fromOffset = (page - 1) * limit;
  const toOffset = fromOffset + limit - 1;

  // Fetch current user session
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    console.error("Auth error fetching user:", authError);
    // Continue without user to fetch public collection
  }

  // Base query: public collection
  let query = supabase.from("media").select("*", { count: "exact" });

  // If authenticated, include watchlist join and filter by user
  // if (user) {
  //   query = supabase
  //     .from("media")
  //     .select("*, user_watchlist!media_id!left(*)", { count: "exact" })
  //     .eq("user_watchlist.user_id", user.id);
  // }

  // Apply media type filter (always)
  query = query.eq("media_type", type);

  // Apply user_watchlist filter only when authenticated
  if (user) {
    query = query.eq("user_watchlist.user_id", user.id);
  }

  // 4. เงื่อนไข ค้นหา และ แนวหนัง (เหมือนเดิม)
  // if (search) {
  //   query = query.ilike("title", `%${search}%`);
  // }

  // if (genre) {
  //   query = query.ilike("genres", `%${genre}%`);
  // }

  // Debug removed

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(fromOffset, toOffset);

  if (error) {
    console.error("Error fetching filtered collection:", error);
    return { data: null, totalPages: 0, count: 0, error };
  }

  // Debug removed

  const flattenedData = data.map((item) => {
    const { user_watchlist, ...rest } = item;
    const watch = user_watchlist?.[0];
    return {
      ...rest,
      ...watch, // merge watchlist columns (status, user_rating, etc.)
      in_watchlist: !!watch,
      watchlist_entry: watch || null,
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
  const { data, error } = await supabase
    .from("media")
    .select("genres")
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
