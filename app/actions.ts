"use server";

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { createClient } from "@/lib/supabase/server";
import {
  REVIEW_MODEL,
  REVIEW_SYSTEM_PROMPT,
  ReviewOutputSchema,
  buildReviewUserMessage,
  type SentenceReview,
} from "@/lib/check/review";
import { isFlagged } from "@/lib/check/flags";
import {
  DAILY_REVIEW_LIMIT,
  DOCUMENT_MAX_LENGTH,
  SOURCE_MAX_LENGTH,
} from "@/lib/check/limits";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type UploadedRecord = {
  visitorId: string;
  checkId: string;
  sentenceCount: number;
};

// "올렸다"는 기록 한 줄을 DB에 넣는다.
// 받는 것은 번호 두 개와 문장 수뿐이다. 문서 내용은 받지 않는다. (D12, D15)
export async function recordUploaded(
  record: UploadedRecord,
): Promise<{ ok: boolean }> {
  // 이 함수는 화면 밖에서도 직접 부를 수 있어서, 받은 값을 다시 확인한다.
  const valid =
    UUID.test(record.visitorId) &&
    UUID.test(record.checkId) &&
    Number.isInteger(record.sentenceCount) &&
    record.sentenceCount >= 1 &&
    record.sentenceCount <= 10000;
  if (!valid) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.from("check_events").insert({
    visitor_id: record.visitorId,
    check_id: record.checkId,
    event: "uploaded",
    sentence_count: record.sentenceCount,
  });

  if (error) {
    console.error("check_events 기록 실패:", error.code, error.message);
    return { ok: false };
  }
  return { ok: true };
}

type CompletedRecord = {
  visitorId: string;
  checkId: string;
  flaggedCount: number;
  replacedCount: number;
  editedCount: number;
  keptCount: number;
};

// "표시된 문장을 모두 확인했다"는 기록 한 줄을 DB에 넣는다. (S8)
// 받는 것은 번호와 개수뿐이다. 문장 내용은 받지 않는다. (D12, D15)
export async function recordCompleted(
  record: CompletedRecord,
): Promise<{ ok: boolean }> {
  const counts = [
    record.flaggedCount,
    record.replacedCount,
    record.editedCount,
    record.keptCount,
  ];
  const valid =
    UUID.test(record.visitorId) &&
    UUID.test(record.checkId) &&
    counts.every((n) => Number.isInteger(n) && n >= 0 && n <= 10000) &&
    // 표시된 문장은 바꿈·고침·그대로 둠 중 정확히 하나로 확인된다.
    record.replacedCount + record.editedCount + record.keptCount ===
      record.flaggedCount;
  if (!valid) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase.from("check_events").insert({
    visitor_id: record.visitorId,
    check_id: record.checkId,
    event: "completed",
    flagged_count: record.flaggedCount,
    replaced_count: record.replacedCount,
    edited_count: record.editedCount,
    kept_count: record.keptCount,
  });

  if (error) {
    console.error("check_events 기록 실패:", error.code, error.message);
    return { ok: false };
  }
  return { ok: true };
}

type ReviewRequest = {
  visitorId: string;
  checkId: string;
  sentences: string[];
  sourceText: string;
};

export type ReviewResponse =
  | { ok: true; reviews: SentenceReview[] }
  // limit: 오늘 횟수를 모두 썼다. failed: 그 밖의 이유로 검사하지 못했다.
  | { ok: false; reason: "limit" | "failed" };

// 이 브라우저 번호가 오늘 검사한 횟수. 세지 못했으면 null. (S10)
async function countReviewsToday(visitorId: string): Promise<number | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("count_reviews_today", {
    p_visitor_id: visitorId,
  });
  if (error || typeof data !== "number") {
    console.error("오늘 검사 횟수를 세지 못함:", error?.code, error?.message);
    return null;
  }
  return data;
}

// 오늘 남은 검사 횟수. 세지 못했으면 null. (S10, D14)
export async function getRemainingReviews(
  visitorId: string,
): Promise<{ remaining: number | null }> {
  if (!UUID.test(visitorId)) return { remaining: null };
  const used = await countReviewsToday(visitorId);
  if (used === null) return { remaining: null };
  return { remaining: Math.max(0, DAILY_REVIEW_LIMIT - used) };
}

// 문장마다 바탕 자료에 근거가 있는지 Claude에게 묻는다. (S4)
// 문서와 바탕 자료는 Claude에게 보내기만 하고 어디에도 저장하지 않는다. (D12)
export async function reviewSentences(
  request: ReviewRequest,
): Promise<ReviewResponse> {
  // 화면 밖에서도 직접 부를 수 있어서, 화면과 같은 제한을 서버에서 다시 확인한다. (D3)
  const valid =
    UUID.test(request.visitorId) &&
    UUID.test(request.checkId) &&
    Array.isArray(request.sentences) &&
    request.sentences.length >= 1 &&
    request.sentences.every((s) => typeof s === "string" && s !== "") &&
    request.sentences.join("\n").length <= DOCUMENT_MAX_LENGTH &&
    typeof request.sourceText === "string" &&
    request.sourceText.trim() !== "" &&
    request.sourceText.length <= SOURCE_MAX_LENGTH;
  if (!valid) return { ok: false, reason: "failed" };

  // 하루 10번을 넘으면 검사하지 않는다. (S10, D14)
  // 횟수를 세지 못하면 검사하지 않는다. 검사 한 번마다 AI 사용료가 들기 때문이다.
  const used = await countReviewsToday(request.visitorId);
  if (used === null) return { ok: false, reason: "failed" };
  if (used >= DAILY_REVIEW_LIMIT) return { ok: false, reason: "limit" };

  const reviews = await askClaude(request.sentences, request.sourceText);
  if (!reviews) return { ok: false, reason: "failed" };

  // 내용 없이 숫자만 기록한다. 기록이 실패해도 검사 결과는 돌려준다. (D15)
  const supabase = await createClient();
  const { error } = await supabase.from("check_events").insert({
    visitor_id: request.visitorId,
    check_id: request.checkId,
    event: "flagged",
    sentence_count: reviews.length,
    flagged_count: reviews.filter(isFlagged).length,
  });
  if (error) {
    console.error("check_events 기록 실패:", error.code, error.message);
  }

  return { ok: true, reviews };
}

// Claude의 답을 문장 순서대로 정리해 돌려준다. 믿을 수 없는 답이면 null.
async function askClaude(
  sentences: string[],
  sourceText: string,
): Promise<SentenceReview[] | null> {
  // 키는 서버의 환경 변수 ANTHROPIC_API_KEY에서 읽는다. 브라우저로 나가지 않는다.
  const client = new Anthropic();

  try {
    const message = await client.beta.messages.parse({
      model: REVIEW_MODEL,
      max_tokens: 16000,
      // Claude가 안전상의 이유로 답을 거절하면 다른 Claude 모델이 이어서 답한다.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: REVIEW_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: buildReviewUserMessage(sentences, sourceText),
        },
      ],
      output_config: { format: betaZodOutputFormat(ReviewOutputSchema) },
    });

    if (message.stop_reason !== "end_turn" || !message.parsed_output) {
      console.error("문장 검사가 끝까지 되지 않음:", message.stop_reason);
      return null;
    }

    // 모든 문장에 답이 정확히 하나씩 있어야 한다.
    // 하나라도 빠지면 "검사하지 않은 문장"이 표시 없이 지나가므로 실패로 본다.
    const byNumber = new Map(
      message.parsed_output.results.map((result) => [result.number, result]),
    );
    const reviews: SentenceReview[] = [];
    for (let number = 1; number <= sentences.length; number++) {
      const result = byNumber.get(number);
      if (!result) {
        console.error("문장 검사 결과에 빠진 문장이 있음:", number);
        return null;
      }
      const quote = result.nearest_quote.trim();
      const suggestion = result.suggestion.trim();
      reviews.push({
        unsupported: result.unsupported,
        awkward: result.awkward,
        abstract: result.abstract,
        // 바탕 자료에 실제로 있는 글일 때만 쓴다.
        nearest: quote !== "" && sourceText.includes(quote) ? quote : null,
        // 제안은 '어색함'이나 '추상적' 문장에만 쓴다. 원래 문장과 같으면 제안이 아니다.
        suggestion:
          (result.awkward || result.abstract) &&
          suggestion !== "" &&
          suggestion !== sentences[number - 1]
            ? suggestion
            : null,
      });
    }
    return reviews;
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Claude 키가 올바르지 않음. ANTHROPIC_API_KEY를 확인.");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.error("Claude 사용 한도에 걸림. 잠시 뒤 다시 시도.");
    } else if (error instanceof Anthropic.APIError) {
      console.error("Claude 요청 실패:", error.status, error.message);
    } else {
      console.error("문장 검사 중 알 수 없는 오류:", error);
    }
    return null;
  }
}
