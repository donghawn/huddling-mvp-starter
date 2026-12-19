// Stage only app files. The default is the 4-story demo, --production includes the full archive.
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
const production = process.argv.includes("--production");
const root = mkdtempSync(join(tmpdir(), "life-week3-"));
for (const path of [
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "tsconfig.json",
  ".vercel/project.json",
  ...(production ? ["public/portraits"] : []),
  "public/featured",
  "public/night.png",
  "public/night-mobile.png",
  "public/fonts/PretendardVariable.woff2",
  "public/fonts/Pretendard-LICENSE.txt",
  "public/van-gogh.jpg",
  "public/jobs.jpg",
  "public/chesky.jpg",
  "public/bong.jpg",
  "public/sky-blocks.svg",
  "public/fonts/pixelify-sans",
  "public/fonts/jersey-10",
  "public/archive-mark.svg",
  "public/life-history-share.png",
  ...[
    "guide.tsx",
    "guide.css",
    "landing.tsx",
    "star-sky.tsx",
    "landing.css",
    "cards.tsx",
    "lines.tsx",
    "layout.tsx",
    "favicon.ico",
    "page.tsx",
    "globals.css",
    "auth.ts",
    "access.tsx",
    "archive.ts",
    "collection.tsx",
    "featured.ts",
    "portrait.tsx",
    "ticket.tsx",
    "api/stories/route.ts",
  ].map((p) => "app/" + p),
]) {
  const dest = join(root, path);
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(path, dest, { recursive: true });
}
mkdirSync(join(root, "data"));
for (const path of [
  "app/portrait-clips.json",
  "app/photos.json",
  "app/notes.json",
  "data/long-stories.json",
  "data/cases.json",
]) {
  if (production) cpSync(path, join(root, path));
  else
    writeFileSync(join(root, path), path.endsWith("cases.json") ? "[]" : "{}");
}
if (!production) {
  const auth = join(root, "app/auth.ts");
  writeFileSync(
    auth,
    readFileSync(auth, "utf8")
      .replace('process.env.NEXT_PUBLIC_WEEK3_DEMO === "1"', "true")
      .replace(/process.env.NEXT_PUBLIC_SUPABASE_\w+/g, '""'),
  );
}
console.log(root);
