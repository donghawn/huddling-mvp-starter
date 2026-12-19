import { useRef, useState, type ReactNode } from "react";
import { Icon, Photo, field, accent } from "./cards";
import { profile } from "./portrait";
import { Slip, type useLines } from "./lines";
import { noteFor, type Entry } from "./ticket";

const fields = [
  "음악",
  "스포츠",
  "영화 연출",
  "연기·방송",
  "문학·미술",
  "과학·기술",
  "교육·사회",
  "창업·경영",
  "기록",
];
const categoryFor = (id: string) => profile(id).field ?? "기록";

function CategoryStrip({ children }: { children: ReactNode }) {
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  return (
    <div
      className="categories"
      role="group"
      aria-label="인물 분야"
      onPointerDown={(e) => {
        drag.current = null;
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag.current = {
          x: e.clientX,
          left: e.currentTarget.scrollLeft,
          moved: false,
        };
        const target = e.target as HTMLElement;
        target.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const start = drag.current;
        if (!start || !(e.buttons & 1)) return;
        const distance = e.clientX - start.x;
        if (!start.moved && Math.abs(distance) < 5) return;
        start.moved = true;
        e.currentTarget.scrollLeft = start.left - distance;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClickCapture={(e) => {
        if (drag.current?.moved && e.detail !== 0) e.stopPropagation();
        drag.current = null;
      }}
    >
      {children}
    </div>
  );
}

export function Collection({
  entries,
  store,
  open,
  edit,
  lines,
  tab,
  status,
}: {
  entries: Entry[];
  store: ReturnType<typeof useLines>;
  open: (id: string) => void;
  edit: (id: string) => void;
  lines: boolean;
  tab: (value: boolean) => void;
  status: ReactNode;
}) {
  const [q, search] = useState("");
  const [category, selectCategory] = useState("전체");
  const categories = new Map<string, string>();
  for (const { id } of entries) categories.set(categoryFor(id), id);
  const selected = categories.has(category) ? category : "전체";
  const normalize = (s: string) => s.replace(/\s/g, "").toLowerCase();
  const query = normalize(q);
  const saved = Object.values(store.lines).sort((a, b) => b.date - a.date);
  const hint = lines ? "이름이나 문장으로 찾기" : "인물 이름으로 찾기";
  const cards = lines
    ? saved
        .filter((e) => normalize(e.name + e.text).includes(query))
        .map((e) => (
          <section key={e.id}>
            <Slip entry={e} text={e.text} open={open} />
            <div className="flex savemeta">
              <time>
                {new Date(e.date).toLocaleDateString("ko-KR", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </time>
              <button onClick={() => edit(e.id)}>문장 변경</button>
            </div>
          </section>
        ))
    : entries
        .filter(
          (e) =>
            (selected === "전체" || categoryFor(e.id) === selected) &&
            normalize(e.name).includes(query),
        )
        .map((e) => (
          <button
            className="tile"
            key={e.id}
            onClick={() => open(e.id)}
            style={accent(e.id)}
          >
            <div className="photo">
              <Photo id={e.id} mode="tile" />
            </div>
            <div className="desc">
              <b>{e.name}</b>
              <span className="quiet">
                {categoryFor(e.id)} · 만 {e.age}세
              </span>
            </div>
          </button>
        ));
  return (
    <div className="pad">
      <div className="tabs" role="tablist" aria-label="인물 도감">
        {[false, true].map((v, i) => (
          <button
            key={i}
            id={"tab" + i}
            role="tab"
            aria-selected={lines === v}
            tabIndex={lines === v ? 0 : -1}
            aria-controls="panel"
            onClick={() => {
              search("");
              tab(v);
            }}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                e.preventDefault();
                document.getElementById("tab" + (1 - i))?.focus();
                search("");
                tab(!v);
              }
            }}
          >
            {v ? "문장" : "인물"}
          </button>
        ))}
      </div>
      <section
        id="panel"
        role="tabpanel"
        aria-labelledby={"tab" + Number(lines)}
      >
        {(!lines || saved.length > 0) && (
          <label className="search">
            <Icon name="search" />
            <input
              aria-label={hint}
              type="search"
              placeholder={hint}
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        )}
        {!lines && !status && categories.size > 0 && (
          <CategoryStrip>
            {["전체", ...fields.filter((f) => categories.has(f))].map(
              (label) => (
                <button
                  key={label}
                  aria-pressed={selected === label}
                  style={
                    label === "전체"
                      ? undefined
                      : accent(categories.get(label)!)
                  }
                  onClick={(e) => {
                    selectCategory(label);
                    e.currentTarget.scrollIntoView({
                      block: "nearest",
                      inline: "nearest",
                    });
                  }}
                >
                  {label}
                </button>
              ),
            )}
          </CategoryStrip>
        )}
        {lines && store.warning}
        {!lines && status ? (
          status
        ) : (
          <div className={"library" + (lines ? " lines" : "")}>
            {cards.length ? (
              cards
            ) : query ? (
              <div className="empty">
                <h2>{lines ? "검색 결과가 없어요" : "찾는 인물이 없어요"}</h2>
                <p>
                  {lines
                    ? "이름이나 문장의 일부로 찾아보세요."
                    : selected !== "전체"
                      ? "다른 분야를 선택하거나 이름을 바꿔보세요."
                      : "이름의 일부만 입력해 보세요."}
                </p>
                <button
                  className="chip"
                  onClick={() => {
                    search("");
                    if (!lines) selectCategory("전체");
                  }}
                >
                  {lines ? "모든 문장 보기" : "전체 인물 보기"}
                </button>
              </div>
            ) : lines ? (
              <div className="empty">
                <div className="blue">
                  <Icon name="bookmark" />
                </div>
                <h2>아직 담은 문장이 없어요</h2>
                <p>
                  이야기를 읽고 마음에 남는 한 문장을
                  <br />
                  여기에 담아보세요.
                </p>
                <button className="chip" onClick={() => tab(false)}>
                  인물 둘러보기
                </button>
              </div>
            ) : (
              <div className="empty">공개된 인물이 아직 없어요.</div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export function Matches({
  age,
  entries,
  home,
  open,
  change,
}: {
  age: number;
  entries: Entry[];
  home: () => void;
  open: (id: string) => void;
  change: (n: number) => void;
}) {
  const ages = [...new Set(entries.map((e) => e.age))]
    .filter((v) => Math.abs(v - age) <= 2)
    .sort((a, b) => a - b);
  const exact = ages.includes(age);
  const shown = exact
    ? [age]
    : ages.sort((a, b) => Math.abs(a - age) - Math.abs(b - age) || a - b);
  const others = ages.filter((v) => !shown.includes(v));
  return (
    <div className="pad">
      <div className="intro">
        <div className="flex">
          <h1 className="heading">
            <strong>{age}</strong>세의 이야기
          </h1>
          <button className="change" onClick={home}>
            나이 변경
          </button>
        </div>
        <p className="lead">
          {exact
            ? "마음이 가는 이야기 한 편을 골라보세요."
            : shown.length
              ? age +
                "세 이야기는 아직 준비 중이에요.\n두 살 차이까지 가까운 나이순으로 보여드려요."
              : "두 살 차이까지 찾아봤지만 아직 이야기가 없어요."}
        </p>
      </div>
      {shown.map((v) =>
        entries
          .filter((d) => d.age === v)
          .map((d) => {
            const note = noteFor(d);
            return (
              <button
                key={d.id}
                className="match"
                onClick={() => open(d.id)}
                style={accent(d.id)}
              >
                <Photo id={d.id} />
                <div className="topic">{note?.topic ?? field(d.id)}</div>
                <h2>{note?.title ?? d.name + "의 이야기"}</h2>
                <div className="who">
                  {d.name}
                  {!exact && <span className="actual"> · {d.age}세</span>}
                  <small>
                    {d.year}년 · {field(d.id)}
                  </small>
                </div>
              </button>
            );
          }),
      )}
      {others.length > 0 && (
        <>
          <div className="minihead">다른 나이로 둘러보기</div>
          <div className="more">
            {others.map((v) => (
              <button key={v} className="chip" onClick={() => change(v)}>
                {v}세
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
