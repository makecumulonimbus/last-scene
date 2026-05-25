import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ""; // ปกติใน Supabase จะเรียก Anon Key ครับ

// createBrowserClient จะจัดการเก็บ Session ลง Cookies ให้เราโดยอัตโนมัติ!
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
