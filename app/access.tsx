"use client";
import {
  useState,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { auth, demo, isArchiveUser } from "./auth";
import { Intro } from "./cards";
import { Landing } from "./landing";
const sections = ["#why", "#guide", "#pixels", "#faq"];
function watchRoute(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  };
}
function currentRoute() {
  return location.pathname + location.hash;
}
export function Access({ children }: { children: (id: string) => ReactNode }) {
  const route = useSyncExternalStore(watchRoute, currentRoute, () => "/");
  const [guest, setGuest] = useState(false);
  function enterGuest() {
    try {
      sessionStorage.setItem("archive-guest", "1");
    } catch {}
    if (["#login", ...sections].includes(location.hash)) {
      history.replaceState(null, "", "/");
      window.dispatchEvent(new Event("hashchange"));
    }
    window.scrollTo(0, 0);
    setGuest(true);
  }
  const [active, setActive] = useState("");
  const [busy, setBusy] = useState(!demo);
  const [error, setError] = useState("");
  useEffect(() => {
    if (demo) return;
    let alive = true;
    const callback = new URL(location.href);
    const failed =
      callback.searchParams.has("error") || callback.hash.includes("error=");
    const returned = callback.searchParams.has("code");
    let unsubscribe = () => {};
    async function start() {
      try {
        if (
          !returned &&
          !failed &&
          callback.hash !== "#login" &&
          sessionStorage.getItem("archive-guest") === "1"
        ) {
          setGuest(true);
          setBusy(false);
          return;
        }
      } catch {}

      try {
        const api = auth();
        const {
          data: { subscription },
        } = api.onAuthStateChange((event, session) => {
          if (!alive) return;
          if (!session || event === "SIGNED_OUT") setActive("");
          else
            setActive((current) =>
              current === session.user.id ? current : "",
            );
        });
        unsubscribe = () => subscription.unsubscribe();
        const {
          data: { session },
        } = await api.getSession();
        if (!alive) return;
        if (returned || failed) {
          const path = sessionStorage.getItem("archive-return") || "/";
          sessionStorage.removeItem("archive-return");
          history.replaceState(
            null,
            "",
            /^\/stories\/age-[23]\d-[0-9]{2}(?:#after)?$/.test(path) ||
              /^\/#(collection|lines|age-[23]\d)$/.test(path)
              ? path
              : "/",
          );
        }
        if (!session) {
          if (failed || returned)
            setError("로그인이 완료되지 않았어요. 다시 시도해 주세요.");
          return;
        }
        const { data, error } = await api.getUser();
        if (!alive) return;
        if (error || !isArchiveUser(data.user)) {
          setError("Google 또는 카카오 계정으로 다시 로그인해 주세요.");
          return;
        }
        setActive(data.user!.id);
      } catch {
        if (alive)
          setError("로그인 상태를 확인하지 못했어요. 다시 시도해 주세요.");
      } finally {
        if (alive) setBusy(false);
      }
    }
    start();
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);
  async function login(provider: "google" | "kakao") {
    setBusy(true);
    setError("");
    try {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const response = await fetch(base + "/auth/v1/settings", {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
        cache: "no-store",
      });
      if (!response.ok) throw Error();
      if (!(await response.json()).external?.[provider]) {
        setError(
          (provider === "google" ? "Google" : "카카오") +
            " 로그인 연결을 준비하고 있어요.",
        );
        setBusy(false);
        return;
      }
      sessionStorage.removeItem("archive-guest");
      sessionStorage.setItem(
        "archive-return",
        location.pathname + location.hash,
      );
      const { error } = await auth().signInWithOAuth({
        provider,
        options: {
          redirectTo: location.origin + "/",
          // Kakao uses the app's consent settings when no extra scopes are requested.
          // Supabase otherwise requests email and profile data by default.
          queryParams: provider === "kakao" ? { scope: "" } : undefined,
        },
      });
      if (error) throw error;
    } catch {
      setBusy(false);
      setError(
        "로그인 페이지를 열지 못했어요. 연결을 확인하고 다시 시도해 주세요.",
      );
    }
  }

  if (!demo && sections.some((hash) => route === "/" + hash))
    return <Landing enterGuest={enterGuest} inside={!!active || guest} />;
  if (active || demo || guest)
    return children(demo ? "demo" : active || "guest");
  if (route === "/" && !error) return <Landing enterGuest={enterGuest} />;

  return (
    <main className="D">
      <Intro />
      <div className="action">
        <button
          className="cta social google"
          disabled={busy}
          onClick={() => login("google")}
        >
          <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19A23.75 23.75 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78Z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
            />
          </svg>
          Google로 계속하기
        </button>
        <button
          className="cta social kakao"
          disabled={busy}
          onClick={() => login("kakao")}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="#191919"
              d="M12 2C5.37 2 0 6.22 0 11.42c0 3.34 2.23 6.27 5.59 7.95l-1.42 4.31c-.12.36.29.64.6.43l5.24-3.45c.65.09 1.31.14 1.99.14 6.63 0 12-4.2 12-9.38S18.63 2 12 2Z"
              transform="translate(0 -1)"
            />
          </svg>
          카카오로 계속하기
        </button>
        <button className="link guest" disabled={busy} onClick={enterGuest}>
          로그인 없이 이용하기
        </button>
        <p role="status" className="error">
          {busy ? "로그인 확인 중…" : error}
        </p>
      </div>
    </main>
  );
}
