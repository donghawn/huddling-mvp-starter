"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { splitSentences } from "@/lib/check/sentences";
import { parseStoredCheck, readCurrentCheckRaw } from "@/lib/check/storage";

// 브라우저 저장소는 서버에서 읽을 수 없다.
// 그래서 서버에서는 "아직 모름"으로 두고, 브라우저에서 진짜 값을 읽는다.
const NOT_LOADED = undefined;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function SentenceList() {
  const raw = useSyncExternalStore(
    subscribe,
    readCurrentCheckRaw,
    () => NOT_LOADED,
  );

  const check = useMemo(
    () => (raw === NOT_LOADED ? null : parseStoredCheck(raw)),
    [raw],
  );
  const sentences = useMemo(
    () => (check ? splitSentences(check.documentText) : []),
    [check],
  );

  if (raw === NOT_LOADED) {
    return <p className="text-neutral-500">불러오는 중…</p>;
  }

  if (!check) {
    return (
      <div className="flex flex-col gap-3">
        <p>올린 문서가 없어요. 먼저 문서와 바탕 자료를 올려 주세요.</p>
        <Link href="/" className="self-start text-blue-600 underline">
          올리는 화면으로 가기
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-neutral-500">
        문장 {sentences.length.toLocaleString()}개로 나눴어요.
      </p>
      <ol className="flex flex-col gap-2">
        {sentences.map((sentence, index) => (
          <li
            key={index}
            className="flex gap-3 rounded border border-neutral-300 p-3"
          >
            <span className="w-8 shrink-0 text-right text-neutral-500">
              {index + 1}
            </span>
            <span>{sentence}</span>
          </li>
        ))}
      </ol>
      <Link href="/" className="self-start text-blue-600 underline">
        다른 문서 올리기
      </Link>
    </div>
  );
}
