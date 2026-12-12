// 올린 문서와 바탕 자료, 검사 결과를 "내 브라우저에만" 두는 곳 (decisions.md D12)
// 서버나 DB로는 보내지 않는다.

import type { SentenceReview } from "./review";

const CURRENT_CHECK_KEY = "doc-check:current";
const REVIEW_RESULT_KEY = "doc-check:review";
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

// 저장된 글자 그대로 돌려준다. 없으면 null.
export function readCurrentCheckRaw(): string | null {
  return window.localStorage.getItem(CURRENT_CHECK_KEY);
}

export function readReviewRaw(): string | null {
  return window.localStorage.getItem(REVIEW_RESULT_KEY);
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
    const value = JSON.parse(raw) as Partial<StoredReview>;
    if (
      typeof value.checkId === "string" &&
      Array.isArray(value.reviews) &&
      value.reviews.every(
        (review) =>
          typeof review?.unsupported === "boolean" &&
          (review.nearest === null || typeof review.nearest === "string"),
      )
    ) {
      return value as StoredReview;
    }
  } catch {
    // 깨져 있으면 검사한 적이 없는 것으로 본다.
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
