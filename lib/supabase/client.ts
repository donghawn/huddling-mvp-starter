// 브라우저에서 도는 코드("use client" 컴포넌트)에서 Supabase를 쓸 때 불러요.
import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createBrowserClient(url, publishableKey);
}
