import { createClient, type User } from "@supabase/supabase-js";

export const demo = process.env.NEXT_PUBLIC_WEEK3_DEMO === "1";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function isArchiveUser(user: User | null) {
  return (
    !!user &&
    !user.is_anonymous &&
    ["google", "kakao"].includes(user.app_metadata.provider ?? "")
  );
}

export function client() {
  if (!url || !key) throw Error("Supabase configuration missing");
  return createClient(url, key, {
    auth: {
      flowType: "pkce",
      persistSession: typeof window !== "undefined",
      autoRefreshToken: typeof window !== "undefined",
      detectSessionInUrl: typeof window !== "undefined",
    },
  });
}
let browser: ReturnType<typeof client> | undefined;
export function auth() {
  return (browser ??= client()).auth;
}
export async function getStories(query: string, options: RequestInit = {}) {
  return fetch("/api/stories?" + query, { ...options, cache: "no-store" });
}
