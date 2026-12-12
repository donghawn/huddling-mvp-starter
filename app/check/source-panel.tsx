"use client";

import { useEffect, useRef } from "react";

// 누른 문장에 대해 바탕 자료 쪽에 보여 줄 것
export type SourceFocus = {
  // 몇 번째 문장을 눌렀는지 (화면에 보이는 번호)
  sentenceNumber: number;
  // 바탕 자료에 근거가 없는 문장인지
  unsupported: boolean;
  // 바탕 자료에서 가장 가까운 부분. 없으면 null.
  nearest: string | null;
};

// 바탕 자료 전체를 보여 주고, 누른 문장과 가장 가까운 부분에 색을 칠한다. (S6, D9)
export function SourcePanel(props: {
  sourceText: string;
  focus: SourceFocus | null;
}) {
  const { sourceText, focus } = props;
  const markRef = useRef<HTMLElement>(null);

  const start = focus?.nearest ? sourceText.indexOf(focus.nearest) : -1;
  const found = start >= 0 && focus?.nearest ? focus.nearest : null;

  // 다른 문장을 누르면 색칠한 부분이 보이도록 바탕 자료를 움직인다.
  useEffect(() => {
    markRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focus?.sentenceNumber, found]);

  return (
    <section
      aria-label="바탕 자료"
      className="flex max-h-[80vh] flex-col gap-3 rounded border border-neutral-300 p-4 lg:sticky lg:top-6"
    >
      <h2 className="font-semibold">바탕 자료</h2>

      <div role="status" className="text-sm">
        {focus === null ? (
          <p className="text-neutral-500">
            표시된 문장을 누르면 바탕 자료의 해당 부분에 색이 칠해져요.
          </p>
        ) : focus.unsupported ? (
          <p className="font-semibold text-amber-600">
            {focus.sentenceNumber}번 문장의 근거를 바탕 자료에서 찾지 못했어요.
            {found
              ? " 가장 비슷한 부분에 색을 칠했어요."
              : " 비슷한 부분도 없어요."}
          </p>
        ) : found ? (
          <p className="font-semibold">
            {focus.sentenceNumber}번 문장과 관련된 부분에 색을 칠했어요.
          </p>
        ) : (
          <p className="text-neutral-500">
            {focus.sentenceNumber}번 문장과 관련된 부분을 바탕 자료에서 찾지
            못했어요.
          </p>
        )}
      </div>

      <p className="overflow-y-auto whitespace-pre-wrap break-words">
        {found === null ? (
          sourceText
        ) : (
          <>
            {sourceText.slice(0, start)}
            <mark
              ref={markRef}
              className="rounded bg-amber-300 px-0.5 text-black"
            >
              {found}
            </mark>
            {sourceText.slice(start + found.length)}
          </>
        )}
      </p>
    </section>
  );
}
