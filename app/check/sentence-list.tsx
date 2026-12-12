"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { recordCompleted, reviewSentences } from "@/app/actions";
import {
  buildHandoffText,
  completionSummary,
} from "@/lib/check/final-document";
import { isFlagged } from "@/lib/check/flags";
import { DAILY_REVIEW_LIMIT } from "@/lib/check/limits";
import { splitSentences } from "@/lib/check/sentences";
import {
  type Decision,
  clearCompletion,
  getVisitorId,
  parseStoredCompletion,
  parseStoredCheck,
  parseStoredDecisions,
  parseStoredReview,
  readCompletionRaw,
  readCurrentCheckRaw,
  readDecisionsRaw,
  readReviewRaw,
  saveCompletion,
  saveDecisions,
  saveReview,
  subscribeToStorage,
} from "@/lib/check/storage";
import { Handoff } from "./handoff";
import { FlaggedSentence } from "./flagged-sentence";
import { SourcePanel, type SourceFocus } from "./source-panel";

// 브라우저 저장소는 서버에서 읽을 수 없다.
// 그래서 서버에서는 "아직 모름"으로 두고, 브라우저에서 진짜 값을 읽는다.
const NOT_LOADED = undefined;
const getNotLoaded = () => NOT_LOADED;

// 지금 검사하고 있는 문서 번호. 같은 문서를 두 번 보내지 않게 막는다.
// (검사 한 번마다 AI 사용료가 든다.)
const reviewsInFlight = new Set<string>();

export function SentenceList() {
  const checkRaw = useSyncExternalStore(
    subscribeToStorage,
    readCurrentCheckRaw,
    getNotLoaded,
  );
  const reviewRaw = useSyncExternalStore(
    subscribeToStorage,
    readReviewRaw,
    getNotLoaded,
  );
  const decisionsRaw = useSyncExternalStore(
    subscribeToStorage,
    readDecisionsRaw,
    getNotLoaded,
  );
  const completionRaw = useSyncExternalStore(
    subscribeToStorage,
    readCompletionRaw,
    getNotLoaded,
  );
  // 검사에 실패한 문서 번호. '다시 검사'를 누르면 비운다.
  const [failure, setFailure] = useState<{
    checkId: string;
    // limit: 오늘 횟수를 모두 썼다. failed: 그 밖의 이유.
    reason: "limit" | "failed";
  } | null>(null);
  // 누른 문장. 어느 문서의 몇 번째 문장인지 함께 기억해서, 다른 문서로 바뀌면 풀린다.
  const [selected, setSelected] = useState<{
    checkId: string;
    index: number;
  } | null>(null);

  const check = useMemo(
    () => (checkRaw === NOT_LOADED ? null : parseStoredCheck(checkRaw)),
    [checkRaw],
  );
  const sentences = useMemo(
    () => (check ? splitSentences(check.documentText) : []),
    [check],
  );
  // 이 문서의 검사 결과만 쓴다. 문장 수가 다르면 믿지 않는다.
  const reviews = useMemo(() => {
    if (!check || reviewRaw === NOT_LOADED) return null;
    const stored = parseStoredReview(reviewRaw);
    if (!stored || stored.checkId !== check.checkId) return null;
    if (stored.reviews.length !== sentences.length) return null;
    return stored.reviews;
  }, [check, reviewRaw, sentences]);

  // 이 문서에서 고른 것만 쓴다.
  const decisions = useMemo<Record<string, Decision>>(() => {
    if (!check || decisionsRaw === NOT_LOADED) return {};
    const stored = parseStoredDecisions(decisionsRaw);
    return stored && stored.checkId === check.checkId ? stored.decisions : {};
  }, [check, decisionsRaw]);

  const loaded = checkRaw !== NOT_LOADED && reviewRaw !== NOT_LOADED;
  const failed = check !== null && failure?.checkId === check.checkId;
  const limitReached = failed && failure?.reason === "limit";
  const needsReview = loaded && check !== null && reviews === null && !failed;

  useEffect(() => {
    if (!needsReview || !check || sentences.length === 0) return;
    const checkId = check.checkId;
    if (reviewsInFlight.has(checkId)) return;
    reviewsInFlight.add(checkId);

    reviewSentences({
      visitorId: getVisitorId(),
      checkId,
      sentences,
      sourceText: check.sourceText,
    })
      .then((response) => {
        if (response.ok) {
          saveReview({ checkId, reviews: response.reviews });
        } else {
          setFailure({ checkId, reason: response.reason });
        }
      })
      .catch(() => setFailure({ checkId, reason: "failed" }))
      .finally(() => reviewsInFlight.delete(checkId));
  }, [needsReview, check, sentences]);

  // 이 문서의 '확인 완료' 표시
  const completion = useMemo(() => {
    if (!check || completionRaw === NOT_LOADED) return null;
    const stored = parseStoredCompletion(completionRaw);
    return stored && stored.checkId === check.checkId ? stored : null;
  }, [check, completionRaw]);

  // 표시된 문장을 어떻게 확인했는지 센다. 검사 전이면 null.
  const tally = useMemo(() => {
    if (!reviews) return null;
    let flagged = 0;
    let replaced = 0;
    let edited = 0;
    let kept = 0;
    reviews.forEach((review, index) => {
      if (!isFlagged(review)) return;
      flagged += 1;
      const decision = decisions[index];
      if (decision?.action === "replaced") replaced += 1;
      if (decision?.action === "edited") edited += 1;
      if (decision?.action === "kept") kept += 1;
    });
    return { flagged, replaced, edited, kept };
  }, [reviews, decisions]);

  const allConfirmed =
    tally !== null &&
    tally.replaced + tally.edited + tally.kept === tally.flagged;
  const checkId = check?.checkId ?? null;
  const completionLoaded = completionRaw !== NOT_LOADED;
  const hasCompletion = completion !== null;

  // 모두 확인하면 '확인 완료'를 붙이고 숫자만 서버에 기록한다.
  // 되돌려서 남은 문장이 생기면 '확인 완료'를 뗀다. (S8)
  useEffect(() => {
    if (!checkId || !tally || !completionLoaded) return;
    if (allConfirmed && !hasCompletion) {
      // 방금 이미 붙였으면 다시 기록하지 않는다. (같은 완료를 두 번 세지 않게)
      const saved = parseStoredCompletion(readCompletionRaw());
      if (saved?.checkId === checkId) return;
      saveCompletion({
        checkId,
        completedAt: new Date().toISOString(),
        flaggedCount: tally.flagged,
        replacedCount: tally.replaced,
        editedCount: tally.edited,
        keptCount: tally.kept,
      });
      recordCompleted({
        visitorId: getVisitorId(),
        checkId,
        flaggedCount: tally.flagged,
        replacedCount: tally.replaced,
        editedCount: tally.edited,
        keptCount: tally.kept,
      }).catch((error) => console.error("완료 기록 실패:", error));
    } else if (!allConfirmed && hasCompletion) {
      clearCompletion();
    }
  }, [checkId, tally, allConfirmed, hasCompletion, completionLoaded]);

  if (!loaded) {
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

  const flaggedCount = reviews?.filter(isFlagged).length ?? 0;
  // 표시된 문장 중 어떻게 할지 고른 문장 수
  const confirmedCount =
    reviews?.filter((r, index) => isFlagged(r) && decisions[index]).length ?? 0;

  // 고른 것을 브라우저에 저장한다. null이면 확인 전으로 되돌린다.
  function decide(index: number, decision: Decision | null) {
    if (!check) return;
    // 화면이 다시 그려지기 전에 연달아 눌러도 앞의 선택이 사라지지 않게,
    // 저장된 최신 내용을 다시 읽어서 그 위에 더한다.
    const stored = parseStoredDecisions(readDecisionsRaw());
    const latest =
      stored && stored.checkId === check.checkId ? stored.decisions : {};
    const next = { ...latest };
    if (decision) next[index] = decision;
    else delete next[index];
    saveDecisions({ checkId: check.checkId, decisions: next });
  }

  // 팀장에게 넘길 글. 확인을 마쳤을 때만 만든다.
  const copyText =
    completion && allConfirmed
      ? buildHandoffText(check.documentText, decisions, completion)
      : null;

  const selectedIndex =
    selected && selected.checkId === check.checkId ? selected.index : null;
  const selectedReview =
    selectedIndex === null ? undefined : reviews?.[selectedIndex];
  const focus: SourceFocus | null =
    selectedIndex === null || !selectedReview
      ? null
      : {
          sentenceNumber: selectedIndex + 1,
          unsupported: selectedReview.unsupported,
          nearest: selectedReview.nearest,
        };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <div role="status" className="flex flex-col gap-2">
          {limitReached ? (
            <p className="font-semibold text-red-600">
              오늘은 {DAILY_REVIEW_LIMIT}번을 모두 썼어요. 내일 다시 써 주세요.
            </p>
          ) : failed ? (
            <>
              <p className="font-semibold text-red-600">
                검사하지 못했어요. 잠시 뒤 다시 해 주세요.
              </p>
              <button
                type="button"
                onClick={() => setFailure(null)}
                className="self-start rounded bg-blue-600 px-4 py-2 font-medium text-white"
              >
                다시 검사
              </button>
            </>
          ) : reviews === null ? (
            <p className="font-semibold">
              검사하는 중… 문장 {sentences.length.toLocaleString()}개를 바탕
              자료와 맞춰 보고 있어요. 1분쯤 걸릴 수 있어요.
            </p>
          ) : flaggedCount > 0 ? (
            <p className="font-semibold">
              표시된 문장 {flaggedCount.toLocaleString()}개 중{" "}
              {confirmedCount.toLocaleString()}개 확인 (전체 문장{" "}
              {sentences.length.toLocaleString()}개)
            </p>
          ) : (
            <p className="font-semibold">표시된 문장이 없어요.</p>
          )}
          {reviews !== null && flaggedCount > confirmedCount && (
            <p>
              아직 {(flaggedCount - confirmedCount).toLocaleString()}개
              남았어요. 모두 확인하면 &apos;확인 완료&apos;가 붙어요.
            </p>
          )}
          {completion && allConfirmed && (
            <div className="rounded border border-green-600 bg-green-600/10 p-3">
              <p className="font-semibold text-green-700">확인 완료</p>
              <p className="text-sm">{completionSummary(completion)}</p>
            </div>
          )}
          {reviews !== null && (
            <p className="text-sm text-neutral-500">
              문서에 있는 문장만 검사해요. 바탕 자료에는 있는데 문서에서 빠진
              내용은 검사하지 않아요.
            </p>
          )}
        </div>

        <ol className="flex flex-col gap-2">
          {sentences.map((sentence, index) => {
            const review = reviews?.[index];
            const isSelected = selectedIndex === index;
            return (
              <li key={index}>
                {review && isFlagged(review) ? (
                  <FlaggedSentence
                    number={index + 1}
                    original={sentence}
                    review={review}
                    isSelected={isSelected}
                    onSelect={() =>
                      setSelected({ checkId: check.checkId, index })
                    }
                    decision={decisions[index] ?? null}
                    onDecide={(decision) => decide(index, decision)}
                  />
                ) : (
                  <div className="flex gap-3 rounded border border-neutral-300 p-3">
                    <span className="w-8 shrink-0 text-right text-neutral-500">
                      {index + 1}
                    </span>
                    <span className="flex-1">{sentence}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <Handoff copyText={copyText} />

        <Link href="/" className="self-start text-blue-600 underline">
          다른 문서 올리기
        </Link>
      </div>
      <SourcePanel sourceText={check.sourceText} focus={focus} />
    </div>
  );
}
