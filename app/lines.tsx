import { useRef, useState } from "react";
import { accent, featured, Photo } from "./cards";
import { brandName, type Story } from "./archive";
import type { Entry } from "./ticket";

type Saved = Entry & { text: string; date: number };
type Lines = Record<string, Saved>;
function read(key: string) {
  const lines: Lines = {};
  let failed = false;
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error();
    for (const [id, item] of Object.entries(raw as Lines)) {
      if (
        /^age-[23]\d-[0-9]{2}$/.test(id) &&
        item?.id === id &&
        typeof item.text === "string" &&
        item.text &&
        typeof item.name === "string" &&
        Number.isInteger(item.age) &&
        ["string", "number"].includes(typeof item.year) &&
        Number.isFinite(item.date) &&
        Number.isFinite(new Date(item.date).getTime())
      )
        lines[id] = item;
      else failed = true;
    }
  } catch {
    failed = true;
  }
  return { lines, failed };
}
// Mounted only after the browser route and account have resolved.
export function useLines(user: string) {
  const key = "life-archive:lines:v1:" + user;
  const [{ lines, failed }, setState] = useState(() => read(key));
  const pending = useRef<Lines>({});
  function persist() {
    const stored = read(key);
    const merged = { ...stored.lines, ...pending.current };
    if (!stored.failed && Object.keys(pending.current).length) {
      try {
        localStorage.setItem(key, JSON.stringify(merged));
        pending.current = {};
      } catch {
        stored.failed = true;
      }
    }
    setState({ lines: merged, failed: stored.failed });
  }
  function save({ id, name, age, year }: Entry, text: string) {
    pending.current[id] = { id, name, age, year, text, date: Date.now() };
    persist();
  }
  const warning = failed && (
    <div className="note" role="alert">
      기기의 저장 기록을 확인할 수 없어요. 이번 변경은 창을 닫거나 새로고침하면
      사라질 수 있어요.<button onClick={persist}>다시 시도</button>
    </div>
  );
  return { lines, save, warning };
}
export function Slip({
  entry,
  text,
  open,
  cycle,
}: {
  entry: Entry;
  text: string;
  open: (id: string) => void;
  cycle?: (step: number) => void;
}) {
  const start = useRef<{ clientX: number; clientY: number } | null>(null);
  return (
    <div
      className="keepsake"
      style={accent(entry.id)}
      onTouchStart={(e) => {
        start.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.clientX,
          dy = e.changedTouches[0].clientY - start.current.clientY;
        start.current = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy))
          cycle?.(dx < 0 ? 1 : -1);
      }}
    >
      <svg
        className="glyph"
        viewBox="0 0 30 22"
        fill="currentColor"
        aria-hidden
      >
        <path d="M0 22V8H3V4H7V1H13V5H9V8H6V12H13V22ZM17 22V8H20V4H24V1H30V5H26V8H23V12H30V22Z" />
      </svg>
      <span className="foil">{brandName}</span>
      <blockquote aria-live="polite">{text}</blockquote>
      <button className="byline source" onClick={() => open(entry.id)}>
        <b>
          {entry.name} · {entry.age}세
        </b>
        <small>{entry.year}년 이야기에서</small>
      </button>
      <Photo id={entry.id} mode="print" />
    </div>
  );
}
export function After({
  row,
  store,
  open,
  home,
  library,
}: {
  row: Story;
  store: ReturnType<typeof useLines>;
  open: (id: string) => void;
  home: () => void;
  library: () => void;
}) {
  const after =
    row.article?.after ?? (row.after_url ? row.after_story : "") ?? "";
  const all = [...(row.article?.body ?? [row.story]), after]
    .flatMap((p) => p.split(/(?<=[.!?])\s+/))
    .filter(Boolean);
  const idx = featured.findIndex((d) => d.id === row.id);
  const picks = [
    [5, 7, 2],
    [6, 9, 3],
    [5, 2, 7],
    [8, 1, 5],
  ][idx] ?? [Math.floor(all.length / 2), all.length - 1, 0];
  const choices = [
    ...new Set([...picks.map((i) => all[i]), ...all].filter(Boolean)),
  ].slice(0, 3);
  const saved = store.lines[row.id]?.text;
  const [choice, pick] = useState(() => Math.max(0, choices.indexOf(saved)));
  const text = choices[choice];
  const cycle = (step: number) =>
    pick((k) => (k + step + choices.length) % choices.length);
  return (
    <div className="pad after">
      {after && (
        <>
          <h1 className="heading">
            {[
              "다시 초보자가 된 잡스",
              "그림의 기초를 배우다",
              "두 번째 영화가 나오기까지",
              "카메라를 들고 뉴욕으로",
            ][idx] ?? row.name + "의 그 이후"}
          </h1>
          <p>{after}</p>
        </>
      )}
      <div className="qtop flex">
        <h2>오늘의 한 문장</h2>
        {choices.length > 1 && (
          <button onClick={() => cycle(1)}>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 4v6h-6M3 20v-6h6M4 9A8.5 8.5 0 0 1 19 7l2 3M20 15a8.5 8.5 0 0 1-15 2l-2-3" />
            </svg>
            다른 문장
          </button>
        )}
      </div>
      <Slip entry={row} text={text} open={open} cycle={cycle} />
      <div className="chooser" style={accent(row.id)}>
        {choices.map((t, j) => (
          <button
            key={t}
            aria-pressed={choice === j}
            aria-label={j + 1 + "번째 문장"}
            onClick={() => pick(j)}
          />
        ))}
      </div>
      <button
        className="cta"
        onClick={() => (saved === text ? library() : store.save(row, text))}
      >
        {saved === text
          ? "모은 문장 보기"
          : saved
            ? "이 문장으로 바꾸기"
            : "이 문장 담기"}
      </button>
      {store.warning}
      <button className="link" onClick={home}>
        다른 이야기 찾기
      </button>
    </div>
  );
}
