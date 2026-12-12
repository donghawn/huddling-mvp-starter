"use client";

import { useState } from "react";
import { flagLabels, type SentenceReview } from "@/lib/check/flags";
import type { Decision } from "@/lib/check/storage";

// 표시된 문장 한 줄. 누르면 바탕 자료가 보이고(S6), 어떻게 할지 고를 수 있다(S7).
// 서비스는 사람이 고르기 전에 문장을 바꾸지 않는다. (PRD 지킬 것 2번)
export function FlaggedSentence(props: {
  number: number;
  original: string;
  // 이 문장의 검사 결과 (표시 종류와 제안)
  review: SentenceReview;
  isSelected: boolean;
  onSelect: () => void;
  // 아직 고르지 않았으면 null
  decision: Decision | null;
  // null을 넘기면 확인 전으로 되돌린다.
  onDecide: (decision: Decision | null) => void;
}) {
  const { number, original, review, isSelected, onSelect, decision, onDecide } =
    props;
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(original);

  // 고쳤거나 제안으로 바꾼 뒤의 문장. 그대로 뒀거나 아직 고르지 않았으면 null.
  const changedText =
    decision && decision.action !== "kept" ? decision.text : null;
  const isDeleted = changedText === "";
  // '어색함'과 '추상적' 문장에만 제안을 보여 준다. (S5)
  const wantsSuggestion = review.awkward || review.abstract;

  function startEditing() {
    onSelect(); // 고치는 동안 바탕 자료의 해당 부분이 보이게 한다.
    setDraft(original);
    setIsEditing(true);
  }

  function saveEdit() {
    const text = draft.trim();
    // 원래 문장과 같으면 고친 것이 아니라 그대로 둔 것으로 센다.
    onDecide(
      text === original ? { action: "kept" } : { action: "edited", text },
    );
    setIsEditing(false);
  }

  return (
    <div
      className={`flex flex-col gap-3 rounded border p-3 ${
        decision
          ? "border-green-600 bg-green-600/10"
          : "border-amber-500 bg-amber-500/10"
      } ${isSelected ? "ring-2 ring-amber-500" : ""}`}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onSelect}
        className="flex w-full cursor-pointer gap-3 text-left"
      >
        <span className="w-8 shrink-0 text-right text-neutral-500">
          {number}
        </span>
        <span className="flex flex-1 flex-col gap-1">
          {changedText === null ? (
            <span>{original}</span>
          ) : (
            <>
              <span>{isDeleted ? "(지운 문장)" : changedText}</span>
              <span className="text-sm text-neutral-500 line-through">
                {original}
              </span>
            </>
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 self-start">
          {flagLabels(review).map((label) => (
            <span
              key={label}
              className="rounded bg-amber-500 px-2 py-0.5 text-sm font-semibold text-black"
            >
              {label}
            </span>
          ))}
        </span>
      </button>

      {wantsSuggestion && !decision && !isEditing && (
        <p className="pl-11 text-sm">
          {review.suggestion ? (
            <>
              <span className="font-semibold">제안: </span>
              {review.suggestion}
            </>
          ) : (
            <span className="text-neutral-500">
              제안할 내용이 바탕 자료에 없어요.
            </span>
          )}
        </p>
      )}

      {isEditing ? (
        <div className="flex flex-col gap-2 pl-11">
          <label
            htmlFor={`edit-${number}`}
            className="text-sm text-neutral-500"
          >
            문장을 고쳐요. 비우고 저장하면 이 문장을 지워요.
          </label>
          <textarea
            id={`edit-${number}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={3}
            className="rounded border border-neutral-400 bg-background p-2"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={saveEdit}
              className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white"
            >
              저장
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded border border-neutral-400 px-3 py-1 text-sm"
            >
              취소
            </button>
          </div>
        </div>
      ) : decision ? (
        <div className="flex items-center gap-3 pl-11 text-sm">
          <span className="font-semibold text-green-700">
            확인함 ·{" "}
            {decision.action === "kept"
              ? "그대로 둠"
              : decision.action === "replaced"
                ? "제안으로 바꿈"
                : isDeleted
                  ? "직접 고침(지움)"
                  : "직접 고침"}
          </span>
          <button
            type="button"
            onClick={() => onDecide(null)}
            className="rounded border border-neutral-400 px-3 py-1"
          >
            되돌리기
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 pl-11">
          {review.suggestion && (
            <button
              type="button"
              onClick={() =>
                onDecide({ action: "replaced", text: review.suggestion ?? "" })
              }
              className="rounded border border-neutral-400 px-3 py-1 text-sm"
            >
              제안으로 바꾸기
            </button>
          )}
          <button
            type="button"
            onClick={startEditing}
            className="rounded border border-neutral-400 px-3 py-1 text-sm"
          >
            직접 고치기
          </button>
          <button
            type="button"
            onClick={() => onDecide({ action: "kept" })}
            className="rounded border border-neutral-400 px-3 py-1 text-sm"
          >
            그대로 두기
          </button>
        </div>
      )}
    </div>
  );
}
