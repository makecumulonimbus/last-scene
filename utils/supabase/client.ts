import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ""; // ปกติใน Supabase จะเรียก Anon Key ครับ

// createBrowserClient will handle session cookies automatically for client-side usage
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

