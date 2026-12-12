// Supabase에 연결할 때 쓰는 주소와 공개 키를 읽어 와요.
// 두 값은 브라우저에 보여도 되는 값이에요. (비밀 키는 여기에 넣지 않아요.)
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Supabase 환경 변수가 없어요. .env.local 파일에 NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY를 넣어 주세요. (.env.example 참고)",
    );
  }

  return { url, publishableKey };
}
