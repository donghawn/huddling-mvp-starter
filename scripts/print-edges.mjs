// Match the 76px portrait grid. Keep a narrow fade near the face and a
// wider fade where shoulders meet the sides. The bottom sits on the card.
import { writeFileSync } from "node:fs";
const size = 76;
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const rows = [];
for (let y = 0; y < size; y++) {
  const width = 5 + Math.min(11, Math.max(0, (y - 34) / 2));
  let start = -1;
  let path = "";
  for (let x = 0; x <= size; x++) {
    const edge = Math.min(x, size - 1 - x);
    const coverage = Math.min(edge / width, (y + 0.5) / 4);
    const threshold = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
    if (coverage >= threshold) {
      if (start < 0) start = x;
    } else if (start >= 0) {
      path += `M${start} ${y}H${x}v1H${start}Z`;
      start = -1;
    }
  }
  rows.push(path);
}
writeFileSync(
  new URL("../public/featured/print-edges.svg", import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">
  <path fill="white" d="${rows.join("\n    ")}"/>
</svg>\n`,
);
