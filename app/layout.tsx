import type { Metadata } from "next";
import { brandName } from "./archive";
import "./globals.css";

const title = `${brandName} — 같은 나이, 다른 이야기`;

export const metadata: Metadata = {
  title,
  applicationName: brandName,
  openGraph: { title, siteName: brandName, locale: "ko_KR", type: "website" },
  description:
    "내 나이에 유명인들은 뭘 하고 있었을까? 만 20세부터 39세까지, 한 사람의 삶에서 한 장면을 만나보세요.",
  icons: { icon: "/archive-mark.svg?v=2" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
