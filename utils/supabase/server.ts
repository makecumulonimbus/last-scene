import { createServerClient } from "@supabase/ssr";
import { NextApiRequest, NextApiResponse } from "next";

export function createSupabaseServerClient(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // ดึงคุกกี้ทั้งหมดที่ส่งมาจากฝั่ง Client (NextApiRequest)
        getAll() {
          return Object.keys(req.cookies).map((name) => ({
            name,
            value: req.cookies[name] ?? "",
          }));
        },
        // ใช้ NextApiResponse ในการเขียนคุกกี้กลับไปให้ Client (เช่น ตอนต่ออายุ Token)
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            // แปลง options ของคุกกี้ให้อยู่ในรูปแบบที่ Pages Router เข้าใจ
            let cookieString = `${name}=${value}`;

            if (options.path) cookieString += `; Path=${options.path}`;
            if (options.maxAge) cookieString += `; Max-Age=${options.maxAge}`;
            if (options.domain) cookieString += `; Domain=${options.domain}`;
            if (options.secure) cookieString += `; Secure`;
            if (options.httpOnly) cookieString += `; HttpOnly`;
            if (options.sameSite)
              cookieString += `; SameSite=${options.sameSite}`;

            res.appendHeader("Set-Cookie", cookieString);
          });
        },
      },
    },
  );
}
