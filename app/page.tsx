"use client";
import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { Access } from "./access";
import { auth, demo, getStories } from "./auth";
import { Intro, Icon, Photo, accent } from "./cards";
import { After, useLines } from "./lines";
import { Collection, Matches } from "./collection";
import { Credit } from "./portrait";
import { noteFor, type Entry } from "./ticket";
import type { Story } from "./archive";

function Reading({ row }: { row: Story }) {
  const id = row.id;
  const [copy, setCopy] = useState("");
  async function share() {
    const url = location.origin + "/stories/" + id + "?via=share";
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        setCopy("링크를 복사했어요.");
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setCopy(url);
    }
  }
  const refs = row.article?.refs ?? [
    [row.source, row.url],
    ["후속 이야기 출처", row.after_url],
  ];
  return (
    <>
      <section className="hero" style={accent(id)}>
        <Photo id={id} />
        <div className="meta">
          만 {row.age}세<span>{row.year}년</span>
        </div>
        <h1>{noteFor(row)?.title ?? row.name + "의 이야기"}</h1>
      </section>
      <div className="pad copy">
        {(row.article?.body ?? [row.story]).map((s, i) => (
          <p key={i}>{s}</p>
        ))}
        <button className="cta" onClick={() => go("/stories/" + id + "#after")}>
          {row.article?.after || row.after_url
            ? "그 이후 보기"
            : "오늘의 한 문장"}
        </button>
        <details>
          <summary>이야기 출처</summary>
          {refs.map(
            ([name, url], i) =>
              url?.startsWith("https://") && (
                <a key={i} target="_blank" rel="noopener noreferrer" href={url}>
                  {name}
                </a>
              ),
          )}
          <Credit id={id} />
        </details>
        <button className="link share" onClick={share}>
          <Icon name="share" />
          이야기 공유
        </button>
        <p className="credit" role="status">
          {copy}
        </p>
      </div>
    </>
  );
}

function go(path: string, replace = false) {
  const state = { lifeBack: replace ? history.state?.lifeBack : true };
  if (replace) history.replaceState(state, "", path);
  else history.pushState(state, "", path);
  window.dispatchEvent(new Event("archive-route"));
  window.scrollTo(0, 0);
}
function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener("archive-route", update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("archive-route", update);
  };
}
const home = () => go("/");
const open = (id: string) => go("/stories/" + id);
const matches = (n: number) => go("/#age-" + n);
function Age({ initial, guest }: { initial: number; guest: boolean }) {
  const [value, set] = useState(String(initial));
  const [error, warn] = useState("");
  const touch = useRef(0);
  const valid = /^[23]\d$/.test(value);
  function change(v: string) {
    set(v);
    warn("");
  }
  function step(n: number) {
    change(
      String(Math.min(39, Math.max(20, (valid ? Number(value) : initial) + n))),
    );
  }
  return (
    <form
      className="action"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) matches(Number(value));
        else warn("만 20~39세 사이의 나이를 숫자로 입력해 주세요.");
      }}
    >
      <div className="bar">내 나이</div>
      <div className="age">
        <button type="button" onClick={() => step(-1)} aria-label="한 살 빼기">
          <Icon name="minus" />
        </button>
        <input
          aria-label="만 나이"
          inputMode="numeric"
          aria-describedby="age-help"
          aria-invalid={!!error}
          value={value}
          onFocus={(e) => e.target.select()}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              step(e.key === "ArrowUp" ? 1 : -1);
            }
          }}
          onWheel={(e) => {
            if (
              document.activeElement === e.currentTarget &&
              Math.abs(e.deltaY) > 12
            )
              step(-Math.sign(e.deltaY));
          }}
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientY;
          }}
          onTouchEnd={(e) => {
            const dy = touch.current - e.changedTouches[0].clientY;
            if (Math.abs(dy) > 36) step(Math.sign(dy));
          }}
        />
        <button type="button" onClick={() => step(1)} aria-label="한 살 더하기">
          <Icon name="plus" />
        </button>
      </div>
      <button className="cta">내 나이의 이야기 열기</button>
      <div id="age-help">
        <p className="error" role="alert">
          {error}
        </p>
        <p className="guide">만 20~39세의 이야기를 찾아볼 수 있어요.</p>
      </div>
      {guest ? (
        <button
          className="link logout"
          type="button"
          onClick={() => {
            try {
              sessionStorage.removeItem("archive-guest");
            } catch {}
            history.replaceState(null, "", "/#login");
            location.reload();
          }}
        >
          로그인하기
        </button>
      ) : (
        !demo && (
          <button
            type="button"
            className="link logout"
            onClick={async () => {
              try {
                const { error } = await auth().signOut({ scope: "local" });
                if (error) throw error;
              } catch {
                warn("로그아웃하지 못했어요. 다시 시도해 주세요.");
              }
            }}
          >
            로그아웃
          </button>
        )
      )}
    </form>
  );
}

function useRows<T>(query: string) {
  const [result, set] = useState<{ query: string; rows?: T[] }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    getStories(query, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok && r.status !== 400) throw Error();
        const rows = await r.json();
        if (!Array.isArray(rows)) throw Error();
        if (!controller.signal.aborted) set({ query, rows });
      })
      .catch(() => {
        if (!controller.signal.aborted) set({ query });
      });
    return () => controller.abort();
  }, [query, attempt]);
  const current = result?.query === query ? result : undefined;
  const status = !current ? (
    <div className="empty" role="status">
      이야기를 불러오고 있어요.
    </div>
  ) : !current.rows ? (
    <div className="empty" role="alert">
      <p>이야기를 불러오지 못했어요.</p>
      <button
        className="chip"
        onClick={() => {
          set(undefined);
          retry((n) => n + 1);
        }}
      >
        다시 시도
      </button>
    </div>
  ) : null;
  return { rows: current?.rows ?? [], status };
}
function Archive({ user }: { user: string }) {
  const path = useSyncExternalStore(
    subscribe,
    () => location.pathname + location.hash,
    () => "",
  );
  return (
    <main className="D">
      {path ? <Screens path={path} user={user} /> : <Intro />}
    </main>
  );
}
function Screens({ path, user }: { path: string; user: string }) {
  const [pathname, hash] = path.split("#");
  const id = pathname.split("/stories/")[1];
  const age = Number(hash?.match(/^age-([23]\d)$/)?.[1]);
  const [lastAge, setAge] = useState(30);
  if (age && age !== lastAge) setAge(age);
  const store = useLines(user);
  const library = hash === "collection" || hash === "lines";
  const all = useRows<Entry>(
    (library || age) && hash !== "lines" ? "collection=all" : "",
  );
  const detail = useRows<Story>(id ? "id=" + encodeURIComponent(id) : "");
  const row = detail.rows[0];
  if (!id && !age && !library)
    return (
      <>
        <Intro open={open} library={() => go("/#collection")} />
        <Age initial={lastAge} guest={user === "guest"} />
      </>
    );
  const after = hash === "after";
  const title = library
    ? "인물 도감"
    : age
      ? "나이별 이야기"
      : after
        ? "그 이후"
        : (row?.name ?? "이야기");
  return (
    <>
      <header className="sub">
        <button
          onClick={() =>
            history.state?.lifeBack ? history.back() : go("/", true)
          }
          aria-label="뒤로"
        >
          <Icon name="back" />
        </button>
        <strong>{title}</strong>
        <button onClick={home} aria-label="처음으로">
          <Icon name="home" />
        </button>
      </header>
      {library ? (
        <Collection
          entries={all.rows}
          store={store}
          open={open}
          edit={(id) => go("/stories/" + id + "#after")}
          lines={hash === "lines"}
          tab={(v) => go(v ? "/#lines" : "/#collection", true)}
          status={all.status}
        />
      ) : age ? (
        (all.status ?? (
          <Matches
            entries={all.rows}
            age={age}
            home={home}
            change={matches}
            open={open}
          />
        ))
      ) : (
        (detail.status ??
        (!row ? (
          <div className="empty">
            <p>지금은 이 이야기를 볼 수 없어요.</p>
            <button className="chip" onClick={home}>
              다른 이야기 찾기
            </button>
          </div>
        ) : after ? (
          <After
            key={row.id}
            row={row}
            store={store}
            open={open}
            home={home}
            library={() => go("/#lines")}
          />
        ) : (
          <Reading key={row.id} row={row} />
        )))
      )}
    </>
  );
}
export default function Page() {
  return <Access>{(user) => <Archive key={user} user={user} />}</Access>;
}
