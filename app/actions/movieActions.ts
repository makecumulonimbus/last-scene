"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { MediaType } from "@/types";

export async function addMovie(formData: FormData) {
  const title = formData.get("title") as string;
  const genre = formData.get("genre") as string;
  const poster_url = formData.get("poster_url") as string;
  const yearStr = formData.get("release_year") as string;
  const release_year = yearStr ? parseInt(yearStr, 10) : null;
  const type = (formData.get("type") as MediaType) || "movie";

  if (!title) {
    return { error: "Title is required" };
  }

  const { error } = await supabase
    .from("movie")
    .insert([{ title, genre, poster_url, release_year, type }]);

  if (error) {
    console.error("Error adding movie:", error);
    return { error: error.message };
  }

  revalidatePath("/");
  revalidatePath(`/collection/${type}`);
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

  const { error } = await supabase
    .from("movie")
    .update({ title, genre, poster_url, release_year, type })
    .eq("id", id);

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
    .from("movie")
    .select("type")
    .eq("id", id)
    .single();

  const { error } = await supabase.from("movie").delete().eq("id", id);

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
    .from("movie")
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

  let query = supabase.from("media").select("*", { count: "exact" });
  query = query.eq("media_type", type);

  // table media_attributes
  // media_attributes where media_id = movie.id

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  if (genre) {
    query = query.ilike("genre", `%${genre}%`);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(fromOffset, toOffset);

  if (error) {
    console.error("Error fetching filtered collection:", error);
    return { data: null, totalPages: 0, count: 0, error };
  }

  const totalPages = count ? Math.ceil(count / limit) : 0;

  return {
    data,
    count: count || 0,
    totalPages,
    error: null,
  };
}

export async function getUniqueGenres(type: MediaType) {
  const { data, error } = await supabase
    .from("movie")
    .select("genre")
    .eq("type", type);

  if (error) {
    console.error("Error fetching genres:", error);
    return [];
  }

  const genreSet = new Set<string>();
  data.forEach((item) => {
    if (item.genre) {
      item.genre.split(",").forEach((g: string) => {
        const cleaned = g.trim();
        if (cleaned) genreSet.add(cleaned);
      });
    }
  });

  return Array.from(genreSet).sort();
}
