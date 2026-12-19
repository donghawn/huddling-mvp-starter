import Image from "next/image";
import type { CSSProperties } from "react";
import { brandName, essays } from "./archive";
import { Portrait, profile } from "./portrait";
import clips from "./portrait-clips.json";

// Silhouettes follow the 76 × 76 crop used by Portrait.
const silhouettes: Record<string, string> = clips;
function printMask(id: string): CSSProperties | undefined {
  const path = silhouettes[id];
  if (!path) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 76" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
  return {
    "--silhouette": `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  } as CSSProperties;
}

const pixels = {
  library:
    "M1 0h3v1h1v3H4v1H1V4H0V1h1ZM8 0h3v1h1v3h-1v1H8V4H7V1h1ZM1 7h3v1h1v3H4v1H1v-1H0V8h1ZM8 7h3v1h1v3h-1v1H8v-1H7V8h1Z",
  home: "M5 1h2v1h1v1h1v1h1v1h1v1h1v1h-2v4H7V8H5v3H2V7H0V6h1V5h1V4h1V3h1V2h1Z",
  bookmark: "M2 1h8v10H9v-1H8V9H7V8H5v1H4v1H3v1H2Z",
};
const icons = {
  share:
    "M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM7.7 10.65l8.6-4.3M7.7 13.35l8.6 4.3",
  back: "M15 5l-7 7 7 7",
  search: "M19 19l-4-4M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0",
  minus: "M3 12h18",
  plus: "M3 12h18M12 3v18",
};
export function Icon({
  name,
}: {
  name: keyof typeof pixels | keyof typeof icons;
}) {
  return name in pixels ? (
    <svg
      className="pixel"
      width="24"
      height="24"
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden
    >
      <path d={pixels[name as keyof typeof pixels]} />
    </svg>
  ) : (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={icons[name as keyof typeof icons]} />
    </svg>
  );
}
export const featured = [essays[1], essays[0], essays[2], essays[3]];
const colors = {
  "문학·미술": "#74bdff",
  "과학·기술": "#75e5b5",
  "영화 연출": "#ff92bc",
  "창업·경영": "#ffbb72",
  음악: "#c9a5ff",
  스포츠: "#c1e37e",
  "연기·방송": "#ff958a",
  "교육·사회": "#76dedf",
};
export function accent(id: string) {
  return {
    "--accent": colors[profile(id).field] ?? "#94b7ff",
  } as CSSProperties;
}
export function field(id: string) {
  return (
    ["기술", "미술", "영화", "창업"][featured.findIndex((d) => d.id === id)] ??
    profile(id).field ??
    "기록"
  );
}
export function Photo({
  id,
  mode = "pic",
}: {
  id: string;
  mode?: "pic" | "print" | "tile";
}) {
  const i = featured.findIndex((d) => d.id === id);
  const corrected = mode !== "pic" && (i === 1 || i === 3);
  return (
    <div
      style={mode === "print" && i < 0 ? printMask(id) : undefined}
      className={
        mode === "print" ? "print " + (i < 0 ? "silhouette" : "cut" + i) : "pic"
      }
    >
      {i < 0 ? (
        <Portrait id={id} />
      ) : (
        <Image
          unoptimized
          loading="eager"
          width={76}
          height={76}
          alt=""
          src={"/featured/" + id + (corrected ? "-print" : "") + ".png"}
        />
      )}
    </div>
  );
}
export function Intro({
  open,
  library,
}: {
  open?: (id: string) => void;
  library?: () => void;
}) {
  return (
    <>
      <header>
        <div className="brand">{brandName}</div>
        {library && (
          <button className="navbtn" onClick={library}>
            <Icon name="library" />
            인물 도감
          </button>
        )}
      </header>
      <h1>나만 뒤처진 것 같은 날</h1>
      <p>내 나이의 그들도 고민이 있었을까요?</p>
      <div className="window">
        <div className="band">
          {[...featured, ...featured].map((d, i) => (
            <button
              key={i}
              disabled={!open}
              aria-hidden={i >= 4}
              tabIndex={i >= 4 ? -1 : 0}
              className="person"
              style={accent(d.id)}
              onClick={() => open?.(d.id)}
            >
              <Photo id={d.id} />
              <div className="text">
                <b>{d.name}</b>
                <p>{d.title}</p>
              </div>
              <div className="number">
                {d.age}
                <small>세</small>
              </div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
