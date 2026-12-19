import type { Metadata } from "next";
import { brandName } from "./archive";
import "./globals.css";

const title = `${brandName} — 같은 나이, 다른 이야기`;

const description =
  "내 나이에 유명인들은 뭘 하고 있었을까? 만 20세부터 39세까지, 한 사람의 삶에서 한 장면을 만나보세요.";
const shareImage = {
  url: "/life-history-share.png",
  width: 1200,
  height: 630,
  alt: "Life History — 내 나이의 그들도 고민이 있었을까요?",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://huddling-mvp-starter.vercel.app"),
  title,
  applicationName: brandName,
  description,
  openGraph: {
    title,
    description,
    siteName: brandName,
    locale: "ko_KR",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
  icons: { icon: "/archive-mark.svg?v=2" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
