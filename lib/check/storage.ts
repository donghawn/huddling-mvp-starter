// 올린 문서와 바탕 자료, 검사 결과를 "내 브라우저에만" 두는 곳 (decisions.md D12)
// 서버나 DB로는 보내지 않는다.

import type { SentenceReview } from "./flags";

const CURRENT_CHECK_KEY = "doc-check:current";
const REVIEW_RESULT_KEY = "doc-check:review";
const DECISIONS_KEY = "doc-check:decisions";
const COMPLETION_KEY = "doc-check:completion";
const VISITOR_ID_KEY = "doc-check:visitor-id";

export type StoredCheck = {
  checkId: string;
  documentText: string;
  sourceText: string;
  uploadedAt: string;
};

export type StoredReview = {
  // 어느 문서의 검사 결과인지
  checkId: string;
  // 문장 순서대로의 결과
  reviews: SentenceReview[];
};

// 표시된 문장을 어떻게 하기로 했는지 (decisions.md D8)
// - kept: 그대로 둔다
// - edited: 직접 고쳤다. text가 빈 글자면 문장을 지운 것이다.
// - replaced: 제안으로 바꿨다. text는 바꾼 뒤의 문장이다.
export type Decision =
  | { action: "kept" }
  | { action: "edited"; text: string }
  | { action: "replaced"; text: string };

export type StoredDecisions = {
  // 어느 문서에 대한 것인지
  checkId: string;
  // 문장 순서(0부터) → 고른 것. 아직 고르지 않은 문장은 들어 있지 않다.
  decisions: Record<string, Decision>;
};

// 표시된 문장을 모두 확인했다는 표시 (S8)
export type StoredCompletion = {
  checkId: string;
  // 모두 확인한 때
  completedAt: string;
  flaggedCount: number;
  replacedCount: number;
  editedCount: number;
  keptCount: number;
};

// 저장한 내용이 바뀌면 화면에 알려 준다.
// (브라우저의 storage 이벤트는 다른 탭에서 바뀔 때만 오기 때문에 직접 알린다.)
const listeners = new Set<() => void>();

export function subscribeToStorage(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function write(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((listener) => listener());
}

export function saveCurrentCheck(check: StoredCheck) {
  write(CURRENT_CHECK_KEY, check);
}

export function saveReview(review: StoredReview) {
  write(REVIEW_RESULT_KEY, review);
}

export function saveDecisions(decisions: StoredDecisions) {
  write(DECISIONS_KEY, decisions);
}

export function saveCompletion(completion: StoredCompletion) {
  write(COMPLETION_KEY, completion);
}

export function clearCompletion() {
  window.localStorage.removeItem(COMPLETION_KEY);
  listeners.forEach((listener) => listener());
}

// 올린 문서와 바탕 자료, 검사 결과, 고른 내용을 이 브라우저에서 모두 지운다. (S9, D12)
// 이름 없는 번호는 하루 횟수를 세는 데 쓰이므로 남긴다.
export function clearAllCheckData() {
  for (const key of [
    CURRENT_CHECK_KEY,
    REVIEW_RESULT_KEY,
    DECISIONS_KEY,
    COMPLETION_KEY,
  ]) {
    window.localStorage.removeItem(key);
  }
  listeners.forEach((listener) => listener());
}

// 저장된 글자 그대로 돌려준다. 없으면 null.
export function readCurrentCheckRaw(): string | null {
  return window.localStorage.getItem(CURRENT_CHECK_KEY);
}

export function readReviewRaw(): string | null {
  return window.localStorage.getItem(REVIEW_RESULT_KEY);
}

export function readDecisionsRaw(): string | null {
  return window.localStorage.getItem(DECISIONS_KEY);
}

export function readCompletionRaw(): string | null {
  return window.localStorage.getItem(COMPLETION_KEY);
}

export function parseStoredCheck(raw: string | null): StoredCheck | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredCheck>;
    if (
      typeof value.checkId === "string" &&
      typeof value.documentText === "string" &&
      typeof value.sourceText === "string" &&
      typeof value.uploadedAt === "string"
    ) {
      return value as StoredCheck;
    }
  } catch {
    // 저장된 내용이 깨져 있으면 올린 것이 없는 것으로 본다.
  }
  return null;
}

export function parseStoredReview(raw: string | null): StoredReview | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as {
      checkId?: unknown;
      reviews?: unknown;
    };
    if (typeof value.checkId !== "string" || !Array.isArray(value.reviews)) {
      return null;
    }
    const reviews: SentenceReview[] = [];
    for (const item of value.reviews as Partial<SentenceReview>[]) {
      if (typeof item?.unsupported !== "boolean") return null;
      reviews.push({
        unsupported: item.unsupported,
        // S5 전에 저장된 결과에는 아래 값이 없다. 없으면 표시가 없는 것으로 본다.
        awkward: item.awkward === true,
        abstract: item.abstract === true,
        nearest: typeof item.nearest === "string" ? item.nearest : null,
        suggestion:
          typeof item.suggestion === "string" ? item.suggestion : null,
      });
    }
    return { checkId: value.checkId, reviews };
  } catch {
    // 깨져 있으면 검사한 적이 없는 것으로 본다.
  }
  return null;
}

function isDecision(value: unknown): value is Decision {
  if (typeof value !== "object" || value === null) return false;
  const decision = value as { action?: unknown; text?: unknown };
  return (
    decision.action === "kept" ||
    ((decision.action === "edited" || decision.action === "replaced") &&
      typeof decision.text === "string")
  );
}

export function parseStoredDecisions(
  raw: string | null,
): StoredDecisions | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredDecisions>;
    if (
      typeof value.checkId === "string" &&
      typeof value.decisions === "object" &&
      value.decisions !== null &&
      Object.values(value.decisions).every(isDecision)
    ) {
      return value as StoredDecisions;
    }
  } catch {
    // 깨져 있으면 아직 아무것도 고르지 않은 것으로 본다.
  }
  return null;
}

export function parseStoredCompletion(
  raw: string | null,
): StoredCompletion | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredCompletion>;
    if (
      typeof value.checkId === "string" &&
      typeof value.completedAt === "string" &&
      [
        value.flaggedCount,
        value.replacedCount,
        value.editedCount,
        value.keptCount,
      ].every((count) => typeof count === "number")
    ) {
      return value as StoredCompletion;
    }
  } catch {
    // 깨져 있으면 아직 확인을 마치지 않은 것으로 본다.
  }
  return null;
}

// 브라우저마다 하나씩 만드는 이름 없는 번호 (decisions.md D15)
export function getVisitorId(): string {
  const saved = window.localStorage.getItem(VISITOR_ID_KEY);
  if (saved) return saved;
  const created = crypto.randomUUID();
  window.localStorage.setItem(VISITOR_ID_KEY, created);
  return created;
}
