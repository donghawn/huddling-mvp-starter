"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// 이 너비보다 넓으면 '넓은 화면'으로 본다. (태블릿 가로·PC)
const WIDE_SCREEN_QUERY = "(min-width: 768px)";

// 창 너비가 기준을 넘나들 때마다 알려 달라고 등록한다.
function subscribeToScreenWidth(onChange: () => void) {
  const media = window.matchMedia(WIDE_SCREEN_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

// 지금 넓은 화면인지 돌려준다.
function readIsWideScreen() {
  return window.matchMedia(WIDE_SCREEN_QUERY).matches;
}

// 서버는 화면 너비를 모른다. 넓은 화면이라고 보고 그린다.
function getWideOnServer() {
  return true;
}

// 넓은 화면에서만 안의 내용을 보여 준다.
// 좁은 화면(휴대폰)에서는 안의 내용을 아예 만들지 않고 안내만 보여 준다.
// (확인 화면은 만들어지는 순간 AI 검사를 시작해서 사용료가 든다.)
export function WideScreenOnly({ children }: { children: ReactNode }) {
  const isWide = useSyncExternalStore(
    subscribeToScreenWidth,
    readIsWideScreen,
    getWideOnServer,
  );

  if (isWide) return <>{children}</>;

  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-lg border border-neutral-300 p-4"
    >
      <p className="font-semibold">PC에서 써 주세요.</p>
      <p className="text-neutral-500">
        문서와 바탕 자료를 나란히 봐야 해서 넓은 화면이 필요해요.
      </p>
    </div>
  );
}
