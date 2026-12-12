// 서버에서 도는 코드(서버 컴포넌트, 서버 액션, 라우트 핸들러)에서 Supabase를 쓸 때 불러요.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

export async function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // 서버 컴포넌트에서는 쿠키를 쓸 수 없어서 여기로 와요.
          // 로그인 기능을 붙일 때 proxy.ts가 쿠키 갱신을 대신 맡아요.
        }
      },
    },
  });
}
