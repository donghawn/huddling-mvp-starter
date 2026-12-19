import { useEffect, useRef, type CSSProperties } from "react";
import { portraits, essays } from "./archive";
import photos from "./photos.json";

export const palette = {
  "문학·미술": ["#009cec", "#005e93"],
  "과학·기술": ["#10b47a", "#006343"],
  "영화 연출": ["#fb3990", "#9d1659"],
  "창업·경영": ["#ff8a02", "#914000"],
  음악: ["#8658f8", "#5234ac"],
  스포츠: ["#96c42b", "#526100"],
  "연기·방송": ["#fc5840", "#a9281a"],
  "교육·사회": ["#04b5b9", "#006164"],
};
type Photo = {
  field: string;
  credit: string;
  license: string;
  link: string;
  path: string;
  name: string;
};
const catalog: Record<string, Photo> = { ...photos };
essays.forEach((e, i) => {
  const p = portraits[i];
  catalog[e.id] = {
    field: Object.keys(palette)[i],
    name: e.name,
    credit: p.credit,
    link: p.link,
    path: "/" + p.photo + ".jpg",
    license: p.license === "CC0" ? "CC0" : "CC BY-SA " + p.license,
  };
});
export const photoIds = Object.keys(catalog).sort((a, b) => a.localeCompare(b));
export function profile(id: string) {
  const photo = catalog[id];
  const field = photo?.field as keyof typeof palette;
  const [ink, text] = palette[field] ?? ["#777", "#333"];
  return {
    photo,
    field,
    ink,
    style: { "--ink": ink, "--text": text } as CSSProperties,
  };
}
export function Credit({ id }: { id: string }) {
  const p = catalog[id];
  if (!p) return null;
  const href =
    p.license === "GODL-India"
      ? "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf"
      : p.license === "CC0"
        ? "https://creativecommons.org/publicdomain/zero/1.0/"
        : p.license.startsWith("CC BY")
          ? "https://creativecommons.org/licenses/" +
            p.license.slice(3).toLowerCase().replace(" ", "/") +
            "/"
          : "";
  return (
    <p className="credit">
      <a href={p.link} target="_blank" rel="noreferrer">
        {p.name} · {p.credit}
      </a>{" "}
      <span className="credit-separator">· </span>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer">
          {p.license}
        </a>
      ) : (
        p.license
      )}{" "}
      · 크롭 및 픽셀 색상 변환
    </p>
  );
}

// Center and scale adjustments for wide compositions and full-length photos.
const crop: Record<number, number[]> = {
  9: [0.52, 0.44, 0.95],
  12: [0.54, 0.37, 0.85],
  17: [0.49, 0.32, 0.86],
  20: [0.52, 0.46, 1],
  22: [0.58, 0.32, 0.9],
  24: [0.49, 0.45, 1],
  30: [0.52, 0.3, 0.95],
  31: [0.46, 0.32, 0.76],
  37: [0.5, 0.31, 0.95],
  44: [0.51, 0.43, 1],
  59: [0.5, 0.46, 1],
  71: [0.5, 0.26, 0.67],
  75: [0.51, 0.44, 1],
  85: [0.5, 0.45, 1],
  90: [0.58, 0.29, 0.8],
  96: [0.5, 0.29, 0.8],
  2: [0.5, 0.29, 0.88],
  4: [0.53, 0.3, 0.72],
  5: [0.42, 0.35, 0.74],
  6: [0.42, 0.13, 0.34],
  7: [0.48, 0.29, 0.9],
  14: [0.54, 0.27, 0.67],
  16: [0.47, 0.21, 0.55],
  18: [0.56, 0.31, 0.78],
  19: [0.52, 0.27, 0.75],
  25: [0.68, 0.29, 0.58],
  27: [0.5, 0.26, 0.72],
  29: [0.55, 0.35, 0.92],
  33: [0.5, 0.35, 0.75],
  38: [0.55, 0.23, 0.7],
  42: [0.51, 0.26, 0.76],
  46: [0.52, 0.46, 0.86],
  47: [0.4, 0.35, 0.78],
  49: [0.5, 0.21, 0.58],
  52: [0.5, 0.28, 0.76],
  58: [0.5, 0.29, 0.8],
  63: [0.58, 0.26, 0.76],
  64: [0.52, 0.28, 0.8],
  70: [0.44, 0.3, 0.84],
  74: [0.59, 0.3, 0.8],
  78: [0.5, 0.32, 0.65],
  81: [0.55, 0.12, 0.38],
  88: [0.53, 0.28, 0.72],
  91: [0.58, 0.25, 0.36],
  97: [0.53, 0.23, 0.53],
  99: [0.52, 0.23, 0.62],
};
// The original crop table uses five entries per year. New crops use stable story IDs.
const extraCrops: Record<string, number[]> = {
  "age-21-06": [0.5, 0.35, 0.9],
  "age-22-06": [0.57, 0.29, 0.83],
};
function cropFor(id: string) {
  const [, age, n] = id.split("-");
  const legacy =
    Number(n) <= 5 ? crop[(Number(age) - 20) * 5 + Number(n) - 1] : undefined;
  return extraCrops[id] ?? legacy ?? [0.5, 0.393, 1];
}
const pattern = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function Portrait({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { photo, ink, field } = profile(id);
  useEffect(() => {
    if (!photo) return;
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    const img = new Image();

    img.onload = () => {
      const size = canvas.width;
      const [cx, cy, scale] = cropFor(id);
      const side = Math.min(img.width, img.height) * scale;
      const start = (w: number, center: number) =>
        Math.max(0, Math.min(w - side, w * center - side / 2));
      ctx.globalAlpha = 1;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        img,
        start(img.width, cx),
        start(img.height, cy),
        side,
        side,
        0,
        0,
        size,
        size,
      );
      const pixels = ctx.getImageData(0, 0, size, size).data;
      const values = Array.from(
        { length: size * size },
        (_, n) =>
          pixels[n * 4] * 0.299 +
          pixels[n * 4 + 1] * 0.587 +
          pixels[n * 4 + 2] * 0.114,
      );
      const sorted = [...values].sort((a, b) => a - b);
      const lo = sorted[Math.floor(sorted.length * 0.04)],
        hi = sorted[Math.floor(sorted.length * 0.96)];
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, size, size);
      values.forEach((value, i) => {
        const x = i % size,
          y = Math.floor(i / size);
        const light = (value - lo) / Math.max(hi - lo, 1);
        const level =
          (1 - light) * 3.5 -
          0.28 +
          (pattern[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
        if (level >= 1) {
          ctx.fillStyle =
            level >= 3
              ? `color-mix(in srgb, ${ink} 75%, ${palette[field][1]})`
              : ink;
          ctx.globalAlpha = level >= 3 ? 1 : level >= 2 ? 0.76 : 0.36;
          ctx.fillRect(x, y, 1, 1);
        }
      });
      canvas.dataset.ready = id;
    };
    img.onerror = () => {
      canvas.dataset.ready = "error";
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          img.src = photo.path;
          observer.disconnect();
        }
      },
      { rootMargin: "450px" },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      img.onload = null;
      img.onerror = null;
    };
  }, [photo, id, ink, field]);
  return (
    <canvas
      key={id}
      ref={ref}
      width={76}
      height={76}
      role="img"
      className="portrait"
      aria-label={photo?.name + " 픽셀 초상"}
    />
  );
}
