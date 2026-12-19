import { useEffect, useRef } from "react";

const colors = [
  "#161620",
  "#20243b",
  "#303960",
  "#405693",
  "#5076d5",
  "#758ff0",
  "#a6b5ff",
  "#dcd7ff",
  "#f5f5ff",
];
function noise(x: number, y: number) {
  const n = Math.sin(x * 91.73 + y * 37.11) * 43758.5453;
  return n - Math.floor(n);
}
const mouseColors = ["#2456ff", "#287cff", "#63b4ff"];
const touchColors = ["#537fff", "#85adff", "#f3f8ff"];
type Spark = {
  mouse: boolean;
  x: number;
  y: number;
  time: number;
  tap: boolean;
  radius: number;
  duration: number;
};

export function StarSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const sky = ref.current!;
    const canvas = layer.current!;
    const landing = sky.closest<HTMLElement>(".landing")!;
    const ctx = canvas.getContext("2d")!;
    const bg = sky.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      width = 0,
      height = 0,
      cell = 0;
    const sparks: Spark[] = [];
    let visible = false,
      animation = 0,
      lastPaint = 0,
      elapsed = 0;
    const cells: {
      x: number;
      y: number;
      d: number;
      phase: number;
      weight: number;
      grain: number;
      alpha: number;
      shade: number;
    }[] = [];
    function paint(seconds: number) {
      // Keep the grid fixed and move waves of light through it.
      for (const pixel of cells) {
        const { x, y, d, phase, weight, grain, alpha } = pixel;
        const wave = Math.sin(phase - seconds * 1.5);
        const offset =
          0.044 * wave + 0.028 * Math.sin(phase * 0.47 - seconds * 0.84);
        const pulse =
          0.9 + 0.24 * Math.cos(phase * 1.6 - seconds * 2.1) + 0.16 * wave;
        const light =
          weight * pulse * Math.exp(-24 * (d - offset) ** 2) + grain;
        const shade = Math.max(
          0,
          Math.min(colors.length - 1, Math.floor(light * 8)),
        );
        if (pixel.shade === shade) continue;
        pixel.shade = shade;
        bg.clearRect(x, y, cell, cell);
        bg.globalAlpha = alpha;
        bg.fillStyle = colors[shade];
        bg.fillRect(x, y, cell - 1, cell - 1);
      }
    }
    function animate(now: number) {
      if (now - lastPaint >= 1000 / 24) {
        if (lastPaint) elapsed += Math.min(now - lastPaint, 100) / 1000;
        lastPaint = now;
        paint(elapsed);
      }
      animation = requestAnimationFrame(animate);
    }
    function syncMotion() {
      cancelAnimationFrame(animation);
      lastPaint = 0;
      if (visible && !document.hidden && !reduce.matches)
        animation = requestAnimationFrame(animate);
      if (reduce.matches) reset();
    }
    function resize() {
      width = canvas.clientWidth;
      height = sky.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(2, window.devicePixelRatio);
      cell = parseFloat(getComputedStyle(landing).getPropertyValue("--cell"));
      for (const c of [ctx, bg]) {
        c.canvas.width = Math.round(c.canvas.clientWidth * ratio);
        c.canvas.height = Math.round(c.canvas.clientHeight * ratio);
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      cells.length = 0;
      for (let x = 0; x < width; x += cell) {
        const u = x / width;
        const ridge =
          0.77 -
          0.56 * u ** 3 +
          0.055 * Math.sin(9 * u) +
          0.025 * Math.cos(24 * u);
        for (let y = 0; y < height; y += cell) {
          const v = y / height;
          const grain = noise(x, y);
          const drift =
            0.05 * Math.sin(21 * u + 9 * v) + 0.028 * Math.cos(44 * u - 19 * v);
          const d = v - ridge - drift;
          const weight =
            (0.7 +
              0.15 * Math.cos(17 * u + v * 8) +
              0.13 * Math.sin(39 * u + 19 * v)) *
            (0.46 + grain * 0.68);
          const offset = 0.24 * noise(x + 5, y) - 0.18;
          // Let the continuous page grid show through between the brighter cells.
          const fade = Math.max(0, Math.min(1, (1 - v - cell / height) / 0.21));
          const textShade = Math.min(
            1,
            Math.max(0.22, (v - 0.44) * 6, (u - 0.85) * 7),
          );
          const alpha = fade * textShade;
          if (Math.abs(d) > 0.45) {
            bg.globalAlpha = alpha;
            bg.fillStyle = colors[0];
            bg.fillRect(x, y, cell - 1, cell - 1);
          } else {
            cells.push({
              x,
              y,
              d,
              phase: 16 * u + 4 * v + drift * 5,
              weight,
              grain: offset,
              alpha,
              shade: -1,
            });
          }
        }
      }
      paint(elapsed);
      sky.dataset.ready = "true";
      reset();
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      sparks.length = 0;
      ctx.clearRect(0, 0, width, canvas.clientHeight);
    }
    function draw(now: number) {
      frame = 0;
      ctx.clearRect(0, 0, width, canvas.clientHeight);
      const { top } = sky.getBoundingClientRect();
      const scroll = window.scrollY;
      const pixels = new Map<number, number>();
      while (sparks.length && now - sparks[0].time >= sparks[0].duration)
        sparks.shift();
      for (const s of sparks) {
        const t = Math.max(0, (now - s.time) / s.duration);
        if (t >= 1) continue;
        const { radius, mouse } = s;
        const palette = mouse ? mouseColors : touchColors;
        const baseAlpha = mouse ? 0.52 : 0.34;
        const origin = top;
        const cx = Math.floor(s.x / cell),
          cy = Math.floor((s.y - scroll - origin) / cell);
        for (let i = -radius; i <= radius; i++) {
          for (let j = -radius; j <= radius; j++) {
            const d = Math.sqrt(i * i + j * j) / radius;
            if (d > (s.tap ? 1 : 0.61)) continue;
            const seed = noise(cx + i, cy + j);
            const wave = Math.abs(d - (1 - (1 - t) ** 3) * 0.83);
            const a =
              (1 - t) * Math.max(0, 1 - d * 1.65, s.tap ? 1 - wave * 6 : 0);
            if (a < seed * 0.58 || a <= 0) continue;
            const x = (cx + i) * cell,
              y = Math.round(origin) + (cy + j) * cell;
            const key = y * (width + cell * 26) + x;
            const v = (y - top) / height;
            const alpha =
              Math.min(1, a * (mouse ? 1.85 : 1.4)) *
              (baseAlpha +
                (1 - baseAlpha) *
                  Math.max(0, Math.min(1, (v - 0.48) * 7, (1 - v) * 6)));
            if ((pixels.get(key) ?? 0) >= alpha) continue;
            pixels.set(key, alpha);
            ctx.clearRect(x, y, cell - 1, cell - 1);
            ctx.globalAlpha = alpha;
            ctx.fillStyle =
              palette[seed > (mouse ? 0.75 : 0.48) ? 2 : seed > 0.22 ? 1 : 0];
            ctx.fillRect(x, y, cell - 1, cell - 1);
          }
        }
        ctx.globalAlpha = 1;
      }
      if (sparks.some((s) => now - s.time < s.duration))
        frame = requestAnimationFrame(draw);
    }
    function touch(e: PointerEvent) {
      const tap = e.type === "pointerdown";
      const x = e.clientX,
        y = e.pageY;
      if (reduce.matches) return;
      const last = sparks.at(-1);
      const time = performance.now();
      if (
        !tap &&
        last &&
        time - last.time < last.duration &&
        Math.hypot(x - last.x, y - last.y) < cell
      )
        return;
      const mouse = e.pointerType === "mouse";
      const radius = mouse ? (tap ? 15 : 9) : tap ? 12 : 6;
      const duration = tap ? 1150 : mouse ? 1300 : 620;
      sparks.push({ x, y, time, tap, radius, duration, mouse });
      if (sparks.length > 80) sparks.shift();
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    observer.observe(sky);
    landing.addEventListener("pointerdown", touch);
    landing.addEventListener("pointermove", touch);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    visibility.observe(sky);
    document.addEventListener("visibilitychange", syncMotion);
    reduce.addEventListener("change", syncMotion);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      landing.removeEventListener("pointerdown", touch);
      landing.removeEventListener("pointermove", touch);
      cancelAnimationFrame(animation);
      visibility.disconnect();
      document.removeEventListener("visibilitychange", syncMotion);
      reduce.removeEventListener("change", syncMotion);
    };
  }, []);
  return (
    <>
      <canvas ref={ref} className="star-sky" aria-hidden="true" />
      <canvas ref={layer} className="pixel-trail" aria-hidden="true" />
    </>
  );
}
